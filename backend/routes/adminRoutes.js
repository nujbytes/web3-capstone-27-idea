const express = require('express');
const router = express.Router();
const { getUserActivityOverview } = require('../controllers/adminController');
const { requireProfile, requireAdminProfile } = require('../middleware/profileMiddleware');

router.use(requireProfile, requireAdminProfile);

router.get('/activity', getUserActivityOverview);

module.exports = router;
