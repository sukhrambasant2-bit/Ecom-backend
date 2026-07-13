const express = require('express');
const router = express.Router();
const {
  getSupportHub,     // Retained Chapter 7 Core
  raiseTicket,       // Retained Chapter 7 Core
  createTicket,      // Chapter 19 Advanced Engine
  getTicketDetails,
  replyToTicket,
  closeTicket,
  getSupportHistory,
  searchFAQs
} = require('../controllers/supportController');

// ==========================================
// 🛡️ Chapter 7: Base Support Matrix
// ==========================================
router.route('/hub').get(getSupportHub);
router.route('/raise-ticket').post(raiseTicket);

// ==========================================
// 🚀 Chapter 19: Advanced Customer Support Center
// ==========================================
router.post('/tickets/create', createTicket);
router.get('/tickets/:ticketId', getTicketDetails);
router.put('/tickets/reply/:ticketId', replyToTicket);
router.put('/tickets/close/:ticketId', closeTicket);
router.get('/history/user/:userId', getSupportHistory);

// Help Center & Global FAQ Search Module
router.get('/faqs/search', searchFAQs);

module.exports = router;
