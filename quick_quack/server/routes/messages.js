// server/routes/messages.js
const express = require('express');
const protect = require('../middleware/protect');
const Message = require('../models/Message');
const router = express.Router();

// @route   POST /api/messages/:receiverId
// @desc    Send a message
// @access  Private
router.post('/:receiverId', protect, async (req, res) => {
    const { content } = req.body;
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    try {
        const newMessage = new Message({
            sender,
            receiver,
            content
        });
        await newMessage.save();
        res.status(201).json(newMessage);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/messages/:friendId
// @desc    Get all messages with a friend
// @access  Private
router.get('/:friendId', protect, async (req, res) => {
    const user1 = req.user.id;
    const user2 = req.params.friendId;
    try {
        const messages = await Message.find({
            $or: [
                { sender: user1, receiver: user2 },
                { sender: user2, receiver: user1 }
            ]
        }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;