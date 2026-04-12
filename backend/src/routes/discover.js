const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getRecommendations, getTrending, getVibes } = require('../controllers/discoverController');
const router = express.Router();

router.get('/recommendations', requireAuth, getRecommendations);
router.get('/trending', getTrending);
router.get('/vibes', getVibes);

module.exports = router;
