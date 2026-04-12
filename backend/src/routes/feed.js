const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const { getFeed } = require('../controllers/feedController');
const router = express.Router();
router.get('/', optionalAuth, getFeed);
module.exports = router;
