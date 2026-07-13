const express = require('express');
const router = express.Router();
const {
  sendSystemNotification,
  getUserNotifications,
  markAsRead
} = require('../controllers/notificationController');

// Clean Enterprise API Endpoints
router.post('/trigger', sendSystemNotification); // Engine trigger route for mock automated events
router.get('/user/:userId', getUserNotifications); // Get user notification center feed
router.put('/read/:notificationId', markAsRead); // Mark notification as read

module.exports = router;
