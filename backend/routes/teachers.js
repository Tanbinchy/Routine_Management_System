const express = require('express');
const router = express.Router();
const createCRUDController = require('../controllers/crudController');
const Teacher = require('../models/Teacher');
const { protect } = require('../middleware/auth');

const { getAll, getById, create, update, remove } = createCRUDController(Teacher);

router.use(protect); // All teacher routes require login

router.route('/').get(getAll).post(create);
router.route('/:id').get(getById).put(update).delete(remove);

module.exports = router;
