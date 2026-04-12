const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { uploadAvatar } = require('../config/cloudinary');
const { getProfile, updateProfile, getSaved, getTasteProfile, getLeaderboard } = require('../controllers/userController');
const router = express.Router();

router.get('/leaderboard', getLeaderboard);
router.get('/me/saved', requireAuth, getSaved);
router.get('/me/taste', requireAuth, getTasteProfile);
router.patch('/me', requireAuth, uploadAvatar, updateProfile);
router.get('/:username', getProfile);

module.exports = router;
