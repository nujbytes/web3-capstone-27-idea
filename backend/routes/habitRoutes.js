const express = require('express');
const router = express.Router();
const {
  createHabit,
  getHabits,
  getHabitById,
  updateHabit,
  deleteHabit
} = require('../controllers/habitController');
const { requireProfile } = require('../middleware/profileMiddleware');

router.use(requireProfile);

router.route('/').get(getHabits).post(createHabit);
router.route('/:id').get(getHabitById).put(updateHabit).delete(deleteHabit);

module.exports = router;
