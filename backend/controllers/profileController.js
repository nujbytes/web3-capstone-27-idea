const User = require('../models/User');
const Habit = require('../models/Habit');
const CheckIn = require('../models/CheckIn');
const AppError = require('../utils/AppError');

exports.getProfiles = async (req, res, next) => {
  try {
    const profiles = await User.aggregate([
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
          checkInCount: { $size: '$checkIns' }
        }
      },
      { $sort: { createdAt: 1 } }
    ]);

    res.status(200).json({
      success: true,
      count: profiles.length,
      data: profiles
    });
  } catch (err) {
    next(err);
  }
};

exports.getProfileById = async (req, res, next) => {
  try {
    const profile = await User.findById(req.params.id);
    if (!profile) {
      return next(new AppError('Profile not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

exports.createProfile = async (req, res, next) => {
  try {
    const { name, avatar, bio, role } = req.body;
    if (!name || !name.trim()) {
      return next(new AppError('Profile name is required.', 400));
    }

    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const profile = await User.create({
      name: name.trim(),
      avatar: avatar || '👤',
      bio: bio || '',
      role: assignedRole
    });

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'avatar', 'bio', 'role'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const profile = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!profile) {
      return next(new AppError('Profile not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteProfile = async (req, res, next) => {
  try {
    const profile = await User.findByIdAndDelete(req.params.id);
    if (!profile) {
      return next(new AppError('Profile not found.', 404));
    }

    const [deletedHabits, deletedCheckIns] = await Promise.all([
      Habit.deleteMany({ user: profile._id }),
      CheckIn.deleteMany({ user: profile._id })
    ]);

    res.status(200).json({
      success: true,
      message: `Profile "${profile.name}" and all associated data removed.`,
      data: {
        removedHabits: deletedHabits.deletedCount,
        removedCheckIns: deletedCheckIns.deletedCount
      }
    });
  } catch (err) {
    next(err);
  }
};
