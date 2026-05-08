const express = require('express');
const router = express.Router();
const {
  generateSchedule,
  getAllSchedules,
  getScheduleById,
  publishSchedule,
  getActiveSchedule,
  deleteSchedule,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/active', getActiveSchedule);
router.post('/generate', generateSchedule);
router.route('/').get(getAllSchedules);
router.route('/:id').get(getScheduleById).delete(deleteSchedule);
router.put('/:id/publish', publishSchedule);

module.exports = router;
