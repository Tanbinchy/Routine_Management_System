const express = require('express');
const router = express.Router();
const createCRUDController = require('../controllers/crudController');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const { getAll, getById, create, update, remove } = createCRUDController(Room);

router.use(protect);

router.route('/').get(getAll).post(create);
router.route('/:id').get(getById).put(update).delete(remove);

module.exports = router;
