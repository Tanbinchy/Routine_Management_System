const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name cannot exceed 150 characters'],
    },
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Course code cannot exceed 20 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    creditHours: {
      type: Number,
      required: [true, 'Credit hours are required'],
      min: [1, 'Minimum 1 credit hour'],
      max: [6, 'Maximum 6 credit hours'],
    },
    // How many class sessions per week
    classesPerWeek: {
      type: Number,
      required: [true, 'Classes per week is required'],
      min: [1, 'At least 1 class per week'],
      max: [7, 'Maximum 7 classes per week'],
    },
    // Duration of each class in minutes
    classDurationMinutes: {
      type: Number,
      required: [true, 'Class duration is required'],
      enum: [45, 60, 75, 90, 120],
      default: 60,
    },
    courseType: {
      type: String,
      enum: ['Theory', 'Lab', 'Tutorial', 'Project'],
      default: 'Theory',
    },
    // Requires a lab room?
    requiresLab: {
      type: Boolean,
      default: false,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Minimum semester 1'],
      max: [12, 'Maximum semester 12'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Course', courseSchema);
