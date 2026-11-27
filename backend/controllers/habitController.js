const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const AppError = require('../utils/AppError');
const { calculateStreaks } = require('../utils/streakHelper');

exports.createHabit = async (req, res, next) => {
  try {
    const { title, description, category, frequency, target, unit } = req.body;
    const habit = await Habit.create({
      user: req.user._id,
      title,
      description,
      category,
      frequency,
      target,
      unit
    });

    res.status(201).json({
      success: true,
      message: 'Habit created successfully',
      data: habit
    });
  } catch (err) {
    next(err);
  }
};

exports.getHabits = async (req, res, next) => {
  try {
    const { category, frequency, search } = req.query;
    const filter = { user: req.user._id };

    if (category && category !== 'All') filter.category = category;
    if (frequency && frequency !== 'all') filter.frequency = frequency;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const habits = await Habit.find(filter).sort({ createdAt: -1 }).lean();
    const todayStr = new Date().toISOString().slice(0, 10);

    const habitIds = habits.map((h) => h._id);
    const checkIns = await CheckIn.find({
      user: req.user._id,
      habit: { $in: habitIds }
    })
      .select('habit checkInDate completedCount note')
      .lean();

    const checkInsByHabit = {};
    for (const ci of checkIns) {
      const key = ci.habit.toString();
      if (!checkInsByHabit[key]) checkInsByHabit[key] = [];
      checkInsByHabit[key].push(ci);
    }

    const enrichedHabits = habits.map((habit) => {
      const list = checkInsByHabit[habit._id.toString()] || [];
      const dates = list.map((c) => c.checkInDate);
      const streaks = calculateStreaks(dates);
      const checkedInToday = dates.includes(todayStr);

      return {
        ...habit,
        ...streaks,
        checkedInToday
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedHabits.length,
      data: enrichedHabits
    });
  } catch (err) {
    next(err);
  }
};

exports.getHabitById = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!habit) {
      return next(new AppError('Habit not found.', 404));
    }

    const checkIns = await CheckIn.find({ habit: habit._id, user: req.user._id })
      .sort({ checkInDate: -1 })
      .lean();
    const streaks = calculateStreaks(checkIns.map((c) => c.checkInDate));

    res.status(200).json({
      success: true,
      data: {
        ...habit,
        ...streaks,
        checkIns
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.updateHabit = async (req, res, next) => {
  try {
    const allowedFields = ['title', 'description', 'category', 'frequency', 'target', 'unit', 'isActive'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!habit) {
      return next(new AppError('Habit not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Habit updated successfully',
      data: habit
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return next(new AppError('Habit not found.', 404));
    }

    await CheckIn.deleteMany({ habit: habit._id });

    res.status(200).json({
      success: true,
      message: 'Habit and associated check-ins deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};
