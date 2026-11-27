const express = require('express');
const router = express.Router();
const {
  createCheckIn,
  undoCheckIn,
  getCheckInHistory,
  getCompletionReport
} = require('../controllers/checkInController');
const { requireProfile } = require('../middleware/profileMiddleware');

router.use(requireProfile);

router.post('/', createCheckIn);
router.get('/history', getCheckInHistory);
router.get('/report', getCompletionReport);
router.delete('/:habitId', undoCheckIn);

module.exports = router;
