const mongoose = require('mongoose');

const constraintSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Constraint name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['hard', 'soft'],
      // hard = must never be violated
      // soft = try to satisfy, but can be broken with penalty
    },
    category: {
      type: String,
      required: true,
      enum: [
        'teacher_overlap',      // No teacher in 2 places at once
        'room_overlap',         // No room used twice at same time
        'batch_overlap',        // No batch in 2 classes at once
        'capacity_check',       // Room capacity >= batch size
        'max_daily_classes',    // Max classes per day for a batch
        'max_weekly_hours',     // Max teacher hours per week
        'gap_minimization',     // Minimize gaps between classes
        'workload_balance',     // Balance teacher workload
        'preferred_slots',      // Prefer certain time slots
        'consecutive_classes',  // Max consecutive classes
        'lab_room_required',    // Lab courses need lab rooms
        'custom',               // Custom rule
      ],
    },
    // For soft constraints, how much does violating it cost?
    penaltyScore: {
      type: Number,
      default: 10,
      min: [1, 'Penalty must be at least 1'],
      max: [100, 'Penalty cannot exceed 100'],
    },
    // Value for the constraint (e.g., maxClasses: 5)
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    description: {
      type: String,
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Constraint', constraintSchema);
