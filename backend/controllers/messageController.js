const Message = require('../models/Message');

// @desc    Get messages by room
// @route   GET /api/messages/:room
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { room } = req.params;
    const messages = await Message.find({ room })
      .populate('sender', 'name email avatar')
      .sort({ createdAt: 1 })
      .limit(50);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Post a message
// @route   POST /api/messages
// @access  Private
const createMessage = async (req, res) => {
  try {
    const { content, room } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const message = await Message.create({
      sender: req.user._id,
      content,
      room: room || 'general',
    });

    const populated = await message.populate('sender', 'name email avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMessages, createMessage };
