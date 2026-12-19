const express = require('express');
const ctrl = require('../controllers/taskControllers');

const router = express.Router();

const protect = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').post(ctrl.createTask).get(ctrl.getTasks);
router
  .route('/:id')
  .get(ctrl.getTask)
  .put(ctrl.updateTask)
  .patch(ctrl.updateTask)
  .delete(ctrl.deleteTask);

module.exports = router;

