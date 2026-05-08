const Schedule = require('../models/Schedule');
const Batch = require('../models/Batch');
const Room = require('../models/Room');
const Constraint = require('../models/Constraint');
const { runGeneticAlgorithm } = require('../services/geneticAlgorithm');

// @desc    Generate a new schedule using Genetic Algorithm
// @route   POST /api/schedules/generate
// @access  Private
const generateSchedule = async (req, res, next) => {
  try {
    const { name, academicYear, semester, options = {} } = req.body;

    if (!name || !academicYear || !semester) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, academicYear, and semester',
      });
    }

    // Load all data from DB
    const [batches, rooms, constraints] = await Promise.all([
      Batch.find({ isActive: true }).populate({
        path: 'enrolledCourses.course enrolledCourses.teacher',
      }),
      Room.find({ isActive: true }),
      Constraint.find({ isActive: true }),
    ]);

    if (batches.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active batches found. Please add batches with enrolled courses first.',
      });
    }

    if (rooms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active rooms found. Please add rooms first.',
      });
    }

    // Check batches have enrolled courses
    const batchesWithCourses = batches.filter(
      (b) => b.enrolledCourses && b.enrolledCourses.length > 0
    );
    if (batchesWithCourses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No batches have enrolled courses. Please assign courses to batches first.',
      });
    }

    // Get version number
    const latestSchedule = await Schedule.findOne().sort('-version');
    const version = latestSchedule ? latestSchedule.version + 1 : 1;

    // Create a "generating" placeholder so frontend can poll status
    const schedule = await Schedule.create({
      name,
      academicYear,
      semester,
      version,
      status: 'generating',
      generatedBy: req.admin._id,
    });

    // Emit socket event: generation started
    const io = req.app.get('io');
    if (io) {
      io.emit('schedule:generating', { scheduleId: schedule._id, name });
    }

    // Run GA (this can take a few seconds)
    const gaResult = runGeneticAlgorithm(
      batchesWithCourses,
      rooms,
      constraints,
      {
        populationSize: options.populationSize || 50,
        generations: options.generations || 100,
        mutationRate: options.mutationRate || 0.05,
        elitismCount: options.elitismCount || 5,
      }
    );

    // Convert GA result genes → DB slot format
    const slots = gaResult.bestChromosome.map((gene) => ({
      day: gene.day,
      startTime: gene.startTime,
      endTime: gene.endTime,
      course: gene.courseId,
      teacher: gene.teacherId,
      room: gene.roomId,
      batch: gene.batchId,
    }));

    // Update schedule with results
    schedule.slots = slots;
    schedule.status = 'draft';
    schedule.fitnessScore = gaResult.fitnessScore;
    schedule.hardViolations = gaResult.hardViolations;
    schedule.softViolations = gaResult.softViolations;
    schedule.generationStats = gaResult.stats;
    await schedule.save();

    // Populate for response
    const populated = await Schedule.findById(schedule._id)
      .populate('slots.course', 'name code')
      .populate('slots.teacher', 'name shortName')
      .populate('slots.room', 'name roomNumber')
      .populate('slots.batch', 'name code');

    // Emit socket event: generation complete
    if (io) {
      io.emit('schedule:generated', {
        scheduleId: schedule._id,
        name,
        fitnessScore: gaResult.fitnessScore,
        hardViolations: gaResult.hardViolations,
      });
    }

    res.status(201).json({
      success: true,
      data: populated,
      message: gaResult.hardViolations === 0
        ? '✅ Schedule generated with no hard constraint violations!'
        : `⚠️ Schedule generated with ${gaResult.hardViolations} hard violations. Consider re-generating.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all schedules
// @route   GET /api/schedules
// @access  Private
const getAllSchedules = async (req, res, next) => {
  try {
    const schedules = await Schedule.find()
      .select('-slots') // Don't return slots in list view (too large)
      .populate('generatedBy', 'name')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single schedule with all slots
// @route   GET /api/schedules/:id
// @access  Private
const getScheduleById = async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('slots.course', 'name code courseType classDurationMinutes')
      .populate('slots.teacher', 'name shortName department')
      .populate('slots.room', 'name roomNumber building floor capacity roomType')
      .populate('slots.batch', 'name code department semester studentCount')
      .populate('generatedBy', 'name');

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish a schedule (make it the active one)
// @route   PUT /api/schedules/:id/publish
// @access  Private
const publishSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    if (schedule.hardViolations > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot publish a schedule with ${schedule.hardViolations} hard constraint violations.`,
      });
    }

    // Archive any currently published schedule
    await Schedule.updateMany(
      { status: 'published' },
      { status: 'archived' }
    );

    schedule.status = 'published';
    schedule.publishedAt = new Date();
    await schedule.save();

    // Emit socket event: new schedule published
    const io = req.app.get('io');
    if (io) {
      io.emit('schedule:published', { scheduleId: schedule._id, name: schedule.name });
    }

    res.status(200).json({
      success: true,
      message: 'Schedule published successfully!',
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the currently published (active) schedule
// @route   GET /api/schedules/active
// @access  Private
const getActiveSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findOne({ status: 'published' })
      .populate('slots.course', 'name code courseType')
      .populate('slots.teacher', 'name shortName department')
      .populate('slots.room', 'name roomNumber building capacity')
      .populate('slots.batch', 'name code department semester');

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'No active schedule found' });
    }

    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a schedule
// @route   DELETE /api/schedules/:id
// @access  Private
const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    if (schedule.status === 'published') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a published schedule. Archive it first.',
      });
    }

    await schedule.deleteOne();

    res.status(200).json({ success: true, message: 'Schedule deleted successfully', data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateSchedule,
  getAllSchedules,
  getScheduleById,
  publishSchedule,
  getActiveSchedule,
  deleteSchedule,
};
