const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { invitePartner, acceptInvite, getMyCouple, unlinkCouple } = require('../controllers/userController');
const router = express.Router();

router.post('/invite', requireAuth, invitePartner);
router.post('/:id/accept', requireAuth, acceptInvite);
router.get('/me', requireAuth, getMyCouple);
router.delete('/me', requireAuth, unlinkCouple);

module.exports = router;
