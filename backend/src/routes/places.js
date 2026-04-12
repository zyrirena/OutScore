const express = require('express');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { upsertPlace, getPlace, searchPlaces, toggleSave } = require('../controllers/placeController');
const router = express.Router();

router.post('/', requireAuth, upsertPlace);
router.get('/search', searchPlaces);
router.get('/:id', optionalAuth, getPlace);
router.post('/:id/save', requireAuth, toggleSave);

module.exports = router;
