const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
      maxlength: [50, 'Room name cannot exceed 50 characters'],
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    building: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true,
    },
    floor: {
      type: Number,
      default: 0,
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [500, 'Capacity cannot exceed 500'],
    },
    roomType: {
      type: String,
      enum: ['Classroom', 'Lab', 'Seminar', 'Auditorium', 'Tutorial'],
      default: 'Classroom',
    },
    // Facilities available in the room
    facilities: {
      type: [String],
      enum: ['Projector', 'Whiteboard', 'AC', 'Computer', 'Internet', 'Smart Board'],
      default: ['Whiteboard'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Time slots this room is NOT available
    unavailableSlots: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Room', roomSchema);
