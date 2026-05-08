// Generic CRUD factory
// This creates standard GET/POST/PUT/DELETE handlers for any Mongoose model
// so we don't repeat the same code for Teachers, Rooms, Courses, Batches

const createCRUDController = (Model, populateFields = []) => {
  // GET all
  const getAll = async (req, res, next) => {
    try {
      // Support filtering, e.g. ?isActive=true&department=CSE
      const queryObj = { ...req.query };
      const excludeFields = ['page', 'limit', 'sort', 'fields', 'search'];
      excludeFields.forEach((f) => delete queryObj[f]);

      let query = Model.find(queryObj);

      // Populate referenced fields (e.g., batch.enrolledCourses.course)
      if (populateFields.length > 0) {
        populateFields.forEach((field) => {
          query = query.populate(field);
        });
      }

      // Search by name
      if (req.query.search) {
        query = Model.find({
          ...queryObj,
          name: { $regex: req.query.search, $options: 'i' },
        });
        if (populateFields.length > 0) {
          populateFields.forEach((field) => {
            query = query.populate(field);
          });
        }
      }

      // Sorting
      if (req.query.sort) {
        query = query.sort(req.query.sort.split(',').join(' '));
      } else {
        query = query.sort('-createdAt'); // Newest first by default
      }

      // Pagination
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 100;
      const skip = (page - 1) * limit;
      query = query.skip(skip).limit(limit);

      const [results, total] = await Promise.all([query, Model.countDocuments(queryObj)]);

      res.status(200).json({
        success: true,
        count: results.length,
        total,
        page,
        pages: Math.ceil(total / limit),
        data: results,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET by ID
  const getById = async (req, res, next) => {
    try {
      let query = Model.findById(req.params.id);

      if (populateFields.length > 0) {
        populateFields.forEach((field) => {
          query = query.populate(field);
        });
      }

      const item = await query;

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`,
        });
      }

      res.status(200).json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  };

  // POST - Create
  const create = async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      res.status(201).json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  };

  // PUT - Update
  const update = async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,          // Return the updated document
        runValidators: true, // Run schema validators on update
      });

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`,
        });
      }

      res.status(200).json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  };

  // DELETE
  const remove = async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`,
        });
      }

      res.status(200).json({
        success: true,
        message: `${Model.modelName} deleted successfully`,
        data: {},
      });
    } catch (error) {
      next(error);
    }
  };

  return { getAll, getById, create, update, remove };
};

module.exports = createCRUDController;
