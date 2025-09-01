// server/routes/friends.js
const express = require('express');
const protect = require('../middleware/protect');
const FriendRequest = require('../models/FriendRequest');
const User = require('../models/User');
const router = express.Router();

// @route   POST /api/friends/request/:receiverId
// @desc    Send a friend request
// @access  Private
router.post('/request/:receiverId', protect, async (req, res) => {
    try {
        const sender = req.user.id;
        const receiver = req.params.receiverId;

        // Check if a request already exists
        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender, receiver },
                { sender: receiver, receiver: sender }
            ]
        });
        if (existingRequest) {
            return res.status(400).json({ msg: 'Friend request already sent or you are already friends.' });
        }

        const newRequest = new FriendRequest({ sender, receiver });
        await newRequest.save();
        res.status(201).json(newRequest);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/friends/requests/received
// @desc    Get received friend requests
// @access  Private
router.get('/requests/received', protect, async (req, res) => {
    try {
        const requests = await FriendRequest.find({ receiver: req.user.id, status: 'pending' }).populate('sender', 'username fullName email');
        res.json(requests);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/friends/requests/sent
// @desc    Get sent friend requests
// @access  Private
router.get('/requests/sent', protect, async (req, res) => {
    try {
        const requests = await FriendRequest.find({ sender: req.user.id, status: 'pending' }).populate('receiver', 'username fullName email');
        res.json(requests);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/friends/accept/:requestId
// @desc    Accept a friend request
// @access  Private
router.post('/accept/:requestId', protect, async (req, res) => {
    try {
        const request = await FriendRequest.findById(req.params.requestId);
        if (!request || request.receiver.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }
        
        request.status = 'accepted';
        await request.save();

        await User.findByIdAndUpdate(request.sender, { $push: { friends: request.receiver } });
        await User.findByIdAndUpdate(request.receiver, { $push: { friends: request.sender } });
        
        await request.deleteOne(); // Or keep it for history if you prefer
        res.json({ msg: 'Friend request accepted' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/friends/request/:requestId
// @desc    Reject or cancel a friend request
// @access  Private
router.delete('/request/:requestId', protect, async (req, res) => {
    try {
        const request = await FriendRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ msg: 'Request not found' });
        }
        // User can cancel a sent request or reject a received one
        if (request.sender.toString() !== req.user.id && request.receiver.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }
        
        await request.deleteOne();
        res.json({ msg: 'Friend request removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;