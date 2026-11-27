const User = require('../models/User');
const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');

exports.getUserActivityOverview = async (req, res, next) => {
  try {
    const [totalProfiles, totalHabits, totalCheckIns] = await Promise.all([
      User.countDocuments(),
      Habit.countDocuments(),
      CheckIn.countDocuments()
    ]);

    const userActivity = await User.aggregate([
      {
        $lookup: {
          from: 'habits',
          localField: '_id',
          foreignField: 'user',
          as: 'habits'
        }
      },
      {
        $lookup: {
          from: 'checkins',
          localField: '_id',
          foreignField: 'user',
          as: 'checkIns'
        }
      },
      {
        $project: {
          name: 1,
          avatar: 1,
          bio: 1,
          role: 1,
          createdAt: 1,
          habitCount: { $size: '$habits' },
          checkInCount: { $size: '$checkIns' },
          lastCheckInDate: { $max: '$checkIns.checkInDate' }
        }
      },
      { $sort: { checkInCount: -1, createdAt: -1 } }
    ]);

    const categoryStats = await Habit.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          count: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers: totalProfiles,
          totalHabits,
          totalCheckIns
        },
        categoryStats,
        users: userActivity
      }
    });
  } catch (err) {
    next(err);
  }
};
