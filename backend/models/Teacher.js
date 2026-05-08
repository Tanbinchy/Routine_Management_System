const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Teacher name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    shortName: {
      type: String,
      required: [true, 'Short name/initials is required'],
      trim: true,
      uppercase: true,
      maxlength: [10, 'Short name cannot exceed 10 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    designation: {
      type: String,
      enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Adjunct'],
      default: 'Lecturer',
    },
    maxWeeklyHours: {
      type: Number,
      default: 20,
      min: [1, 'Must teach at least 1 hour per week'],
      max: [40, 'Cannot exceed 40 hours per week'],
    },
    // Days teacher is NOT available (e.g., ["Saturday", "Sunday"])
    unavailableDays: {
      type: [String],
      enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      default: [],
    },
    // Time slots teacher prefers NOT to teach (e.g., ["08:00", "09:00"])
    unavailableSlots: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Teacher', teacherSchema);
