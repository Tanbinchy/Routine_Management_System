const express = require('express');
const router = express.Router();
const createCRUDController = require('../controllers/crudController');
const Batch = require('../models/Batch');
const { protect } = require('../middleware/auth');

const { getAll, getById, create, update, remove } = createCRUDController(Batch, [
  { path: 'enrolledCourses.course', select: 'name code creditHours classesPerWeek' },
  { path: 'enrolledCourses.teacher', select: 'name shortName' },
]);

router.use(protect);

router.route('/').get(getAll).post(create);
router.route('/:id').get(getById).put(update).delete(remove);

module.exports = router;
