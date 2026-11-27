const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Profile reference is required']
    },
    habit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: [true, 'Habit reference is required']
    },
    checkInDate: {
      type: String,
      required: [true, 'Check-in date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'checkInDate must be in YYYY-MM-DD format']
    },
    completedCount: {
      type: Number,
      default: 1,
      min: [1, 'Completed count must be at least 1']
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters'],
      default: ''
    }
  },
  { timestamps: true }
);

checkInSchema.index({ habit: 1, checkInDate: 1 }, { unique: true });
checkInSchema.index({ user: 1, checkInDate: -1 });

module.exports = mongoose.model('CheckIn', checkInSchema);
