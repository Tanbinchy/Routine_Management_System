const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Batch name is required'],
      trim: true,
      maxlength: [100, 'Batch name cannot exceed 100 characters'],
    },
    code: {
      type: String,
      required: [true, 'Batch code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Minimum semester 1'],
      max: [12, 'Maximum semester 12'],
    },
    year: {
      type: Number,
      required: [true, 'Academic year is required'],
    },
    studentCount: {
      type: Number,
      required: [true, 'Student count is required'],
      min: [1, 'Must have at least 1 student'],
      max: [500, 'Cannot exceed 500 students'],
    },
    // Which courses this batch is enrolled in
    // Array of: { course: courseId, teacher: teacherId }
    enrolledCourses: [
      {
        course: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Course',
          required: true,
        },
        teacher: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Teacher',
          required: true,
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Batch', batchSchema);
