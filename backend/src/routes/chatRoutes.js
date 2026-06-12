const express = require('express');
const { getMessages, getAllSessions, sendMessage, getUnreadTotal } = require('../controllers/chatController');
const router = express.Router();

router.get('/sessions', getAllSessions);
router.get('/unread', getUnreadTotal);
router.get('/:session_id', getMessages);
router.post('/', sendMessage);

module.exports = router;
