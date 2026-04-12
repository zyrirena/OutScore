const express = require('express');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { uploadPhotos } = require('../config/cloudinary');
const { createReview, getReview, deleteReview, toggleLike, addComment } = require('../controllers/reviewController');
const router = express.Router();

router.post('/', requireAuth, uploadPhotos, createReview);
router.get('/:id', optionalAuth, getReview);
router.delete('/:id', requireAuth, deleteReview);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/comments', requireAuth, addComment);

module.exports = router;
