const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Profile reference is required']
    },
    title: {
      type: String,
      required: [true, 'Habit title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: ''
    },
    category: {
      type: String,
      enum: ['Health', 'Productivity', 'Learning', 'Fitness', 'Mindfulness', 'Other'],
      default: 'Other'
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'weekly'],
      default: 'daily'
    },
    target: {
      type: Number,
      required: [true, 'Target count is required'],
      min: [1, 'Target must be at least 1'],
      max: [100, 'Target cannot exceed 100'],
      default: 1
    },
    unit: {
      type: String,
      trim: true,
      default: 'times'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

habitSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Habit', habitSchema);
