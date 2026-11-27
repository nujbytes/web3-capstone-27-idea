const mongoose = require('mongoose');
const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const AppError = require('../utils/AppError');
const { calculateStreaks } = require('../utils/streakHelper');

exports.createCheckIn = async (req, res, next) => {
  try {
    const { habitId, checkInDate, completedCount, note } = req.body;

    if (!habitId) {
      return next(new AppError('habitId is required.', 400));
    }

    const habit = await Habit.findOne({ _id: habitId, user: req.user._id });
    if (!habit) {
      return next(new AppError('Habit not found or does not belong to this profile.', 404));
    }

    const dateStr = checkInDate || new Date().toISOString().slice(0, 10);

    const checkIn = await CheckIn.create({
      user: req.user._id,
      habit: habit._id,
      checkInDate: dateStr,
      completedCount: completedCount || habit.target || 1,
      note: note || ''
    });

    const allDates = await CheckIn.find({ habit: habit._id }).distinct('checkInDate');
    const streaks = calculateStreaks(allDates);

    res.status(201).json({
      success: true,
      message: 'Daily check-in recorded',
      data: {
        checkIn,
        streaks
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.undoCheckIn = async (req, res, next) => {
  try {
    const { habitId } = req.params;
    const dateStr = req.query.date || new Date().toISOString().slice(0, 10);

    const deleted = await CheckIn.findOneAndDelete({
      user: req.user._id,
      habit: habitId,
      checkInDate: dateStr
    });

    if (!deleted) {
      return next(new AppError('Check-in not found for the specified date.', 404));
    }

    const allDates = await CheckIn.find({ habit: habitId }).distinct('checkInDate');
    const streaks = calculateStreaks(allDates);

    res.status(200).json({
      success: true,
      message: 'Check-in removed',
      data: { streaks }
    });
  } catch (err) {
    next(err);
  }
};

exports.getCheckInHistory = async (req, res, next) => {
  try {
    const { habitId, startDate, endDate } = req.query;
    const query = { user: req.user._id };

    if (habitId) query.habit = habitId;
    if (startDate || endDate) {
      query.checkInDate = {};
      if (startDate) query.checkInDate.$gte = startDate;
      if (endDate) query.checkInDate.$lte = endDate;
    }

    const records = await CheckIn.find(query)
      .populate('habit', 'title category frequency target unit')
      .sort({ checkInDate: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (err) {
    next(err);
  }
};

exports.getCompletionReport = async (req, res, next) => {
  try {
    const period = req.query.period === 'monthly' ? 'monthly' : 'weekly';
    const days = period === 'monthly' ? 30 : 7;

    const startDateObj = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000);
    const startDateStr = startDateObj.toISOString().slice(0, 10);
    const endDateStr = new Date().toISOString().slice(0, 10);

    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    const dailyBreakdown = await CheckIn.aggregate([
      {
        $match: {
          user: userObjectId,
          checkInDate: { $gte: startDateStr, $lte: endDateStr }
        }
      },
      {
        $group: {
          _id: '$checkInDate',
          completedHabits: { $sum: 1 },
          totalUnitsCompleted: { $sum: '$completedCount' }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          completedHabits: 1,
          totalUnitsCompleted: 1
        }
      }
    ]);

    const habitBreakdown = await Habit.aggregate([
      { $match: { user: userObjectId, isActive: true } },
      {
        $lookup: {
          from: 'checkins',
          let: { habitId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$habit', '$$habitId'] },
                    { $gte: ['$checkInDate', startDateStr] },
                    { $lte: ['$checkInDate', endDateStr] }
                  ]
                }
              }
            }
          ],
          as: 'periodCheckIns'
        }
      },
      {
        $project: {
          title: 1,
          category: 1,
          frequency: 1,
          target: 1,
          completedDays: { $size: '$periodCheckIns' },
          expectedDays: { $literal: days },
          completionRate: {
            $round: [
              { $multiply: [{ $divide: [{ $size: '$periodCheckIns' }, days] }, 100] },
              1
            ]
          }
        }
      },
      { $sort: { completionRate: -1, title: 1 } }
    ]);

    const totalPossible = habitBreakdown.length * days;
    const totalCompleted = habitBreakdown.reduce((acc, item) => acc + item.completedDays, 0);
    const overallCompletionRate =
      totalPossible > 0 ? Number(((totalCompleted / totalPossible) * 100).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      data: {
        period,
        days,
        startDate: startDateStr,
        endDate: endDateStr,
        totalActiveHabits: habitBreakdown.length,
        totalCompletedCheckIns: totalCompleted,
        overallCompletionRate,
        dailyBreakdown,
        habitBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
};
