// @desc    Get Customer Support Hub & Raise Ticket (Chapter 7 Flow)
// @route   GET /api/v1/support/hub
// @access  Public/User
exports.getSupportHub = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Welcome to Customer Support Help Center",
      channels: {
        liveChat: {
          status: "Online",
          estimatedWaitTime: "2 Minutes",
          action: "Connect to live agent via WebSocket (Ready)"
        },
        callSupport: {
          tollFreeNumber: "1800-123-TOONS",
          timings: "9 AM to 9 PM IST"
        },
        emailSupport: {
          supportEmail: "support@ss3dtoons.com",
          responseTime: "Within 24 Hours"
        }
      },
      ticketPipeline: {
        action: "POST /api/v1/support/raise-ticket",
        requiredFields: ["userId", "subject", "issueType", "description"]
      },
      complaintTracking: {
        action: "GET /api/v1/support/track/:ticketId",
        exampleTicketId: "TKT-78945-XYZ"
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Simulate Raising a Support Ticket
// @route   POST /api/v1/support/raise-ticket
exports.raiseTicket = async (req, res) => {
  try {
    const { userId, subject, issueType, description } = req.body;

    if (!userId || !subject || !issueType) {
      return res.status(400).json({ success: false, message: "Please provide all required fields." });
    }

    // Generate a random dynamic Ticket ID
    const generatedTicketId = `TKT-${Math.floor(10000 + Math.random() * 90000)}-SS`;

    res.status(201).json({
      success: true,
      message: "Support ticket raised successfully!",
      ticketId: generatedTicketId,
      status: "Open",
      priority: "Medium",
      assignedTo: "Technical Support Team",
      trackingUrl: `/api/v1/support/track/${generatedTicketId}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const SupportTicket = require('../models/SupportTicket');
const FAQ = require('../models/FAQ');

// NOTE: Aapke purane `getSupportHub` aur `raiseTicket` functions upar waise hi rahenge.
// Hum yahan se Chapter 19 ke naye functions append kar rahe hain:

// @desc    Create a Support Ticket with Category Context
// @route   POST /api/v1/support/tickets/create
// @access  Public
exports.createTicket = async (req, res) => {
  try {
    const { userId, subject, issueType, relatedOrderId, initialMessage, attachments } = req.body;

    if (!userId || !subject || !issueType || !initialMessage) {
      return res.status(400).json({ success: false, message: "Please fill all required tracking metrics." });
    }

    const ticket = await SupportTicket.create({
      user: userId,
      subject,
      issueType,
      relatedOrder: relatedOrderId || null,
      conversation: [
        {
          sender: 'User',
          message: initialMessage,
          attachments: attachments || []
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Support ticket generated and assigned to active moderation queue.",
      data: ticket
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get complete details of a specific ticket
// @route   GET /api/v1/support/tickets/:ticketId
// @access  Public
exports.getTicketDetails = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.ticketId).populate('user', 'name email');
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket document context missing." });
    }
    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Reply to an existing ticket conversation thread
// @route   PUT /api/v1/support/tickets/reply/:ticketId
// @access  Public
exports.replyToTicket = async (req, res) => {
  try {
    const { sender, message, attachments } = req.body;
    if (!sender || !message) {
      return res.status(400).json({ success: false, message: "Sender identity and message stream required." });
    }

    const ticket = await SupportTicket.findById(req.params.ticketId);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Target ticket not found." });
    }

    // Append conversation packet
    ticket.conversation.push({ sender, message, attachments: attachments || [] });
    // Update status dynamically if support agent responds
    if (sender === 'Support_Agent' && ticket.status === 'Open') {
      ticket.status = 'In_Progress';
    }

    await ticket.save();
    res.status(200).json({ success: true, message: "Reply added to ticket registry stack.", data: ticket });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Close an existing ticket
// @route   PUT /api/v1/support/tickets/close/:ticketId
// @access  Public
exports.closeTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.ticketId,
      { status: 'Closed' },
      { new: true }
    );
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Target ticket not found." });
    }
    res.status(200).json({ success: true, message: "Ticket resolved and marked as Closed.", data: ticket });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Fetch user's total support history records
// @route   GET /api/v1/support/history/user/:userId
// @access  Public
exports.getSupportHistory = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ user: req.params.userId }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Search Help Center FAQs via Index Lookup
// @route   GET /api/v1/support/faqs/search
// @access  Public
exports.searchFAQs = async (req, res) => {
  try {
    const { query } = req.query;
    let faqs;
    if (query) {
      // Fast indexed text matching lookup
      faqs = await FAQ.find({ $text: { $search: query } });
    } else {
      faqs = await FAQ.find({}); // Return all if no query string supplied
    }
    res.status(200).json({ success: true, count: faqs.length, data: faqs });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
