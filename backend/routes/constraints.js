const express = require('express');
const router = express.Router();
const createCRUDController = require('../controllers/crudController');
const Constraint = require('../models/Constraint');
const { protect } = require('../middleware/auth');

const { getAll, getById, create, update, remove } = createCRUDController(Constraint);

router.use(protect);

router.route('/').get(getAll).post(create);
router.route('/:id').get(getById).put(update).delete(remove);

module.exports = router;
