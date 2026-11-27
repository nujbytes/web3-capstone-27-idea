const User = require('../models/User');
const AppError = require('../utils/AppError');

const requireProfile = async (req, res, next) => {
  try {
    const profileId = req.headers['x-profile-id'] || req.query.profileId;

    if (!profileId) {
      return next(new AppError('Active profile not selected. Please select or create a profile.', 400));
    }

    const profile = await User.findById(profileId);
    if (!profile) {
      return next(new AppError('Selected profile no longer exists.', 404));
    }

    req.user = profile;
    next();
  } catch (error) {
    next(error);
  }
};

const requireAdminProfile = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Access denied. Admin profile required.', 403));
  }
  next();
};

module.exports = { requireProfile, requireAdminProfile };
