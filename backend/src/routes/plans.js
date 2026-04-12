const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { generatePlan, savePlan, getMyPlans } = require('../controllers/planController');
const router = express.Router();

router.post('/generate', requireAuth, generatePlan);
router.post('/', requireAuth, savePlan);
router.get('/mine', requireAuth, getMyPlans);

module.exports = router;
