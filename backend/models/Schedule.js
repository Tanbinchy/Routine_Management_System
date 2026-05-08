const mongoose = require('mongoose');

// A single slot in the timetable
const slotSchema = new mongoose.Schema({
  day: {
    type: String,
    required: true,
    enum: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  startTime: {
    type: String,
    required: true,
    // Format: "HH:MM" e.g. "09:00"
  },
  endTime: {
    type: String,
    required: true,
  },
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
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true,
  },
});

const scheduleSchema = new mongoose.Schema(
  {
    version: {
      type: Number,
      required: true,
      default: 1,
    },
    name: {
      type: String,
      required: [true, 'Schedule name is required'],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      // e.g. "2024-2025"
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      enum: ['Spring', 'Summer', 'Fall', 'Winter'],
    },
    status: {
      type: String,
      enum: ['generating', 'draft', 'published', 'archived'],
      default: 'draft',
    },
    // All time slots in this schedule
    slots: [slotSchema],
    // Score given by the genetic algorithm (higher = better)
    fitnessScore: {
      type: Number,
      default: 0,
    },
    // How many constraint violations
    hardViolations: {
      type: Number,
      default: 0,
    },
    softViolations: {
      type: Number,
      default: 0,
    },
    // Generation stats
    generationStats: {
      populationSize: Number,
      generations: Number,
      timeMs: Number,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    publishedAt: {
      type: Date,
    },
    notes: {
      type: String,
      maxlength: [500],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Schedule', scheduleSchema);
