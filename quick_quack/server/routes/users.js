// server/routes/users.js
const express = require('express');
const User = require('../models/User');
const protect = require('../middleware/protect');
const router = express.Router();

// @route   GET /api/users/discover
// @desc    Get all users except the current user and their friends
// @access  Private
router.get('/discover', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const friends = user.friends;
        const users = await User.find({ 
            _id: { $ne: req.user.id, $nin: friends } 
        }).select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/users/friends
// @desc    Get friends of the current user
// @access  Private
router.get('/friends', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate('friends', 'username fullName avatar email');
        res.json(user.friends);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/users/:id
// @desc    Get user profile by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password').populate('friends', 'username fullName avatar');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/users/profile
// @desc    Update current user's profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
    const { fullName, username, email, bio, avatar } = req.body;
    
    try {
        // Check if username is already taken by another user
        if (username) {
            const existingUser = await User.findOne({ 
                username, 
                _id: { $ne: req.user.id } 
            });
            if (existingUser) {
                return res.status(400).json({ message: 'Username is already taken' });
            }
        }
        
        // Check if email is already taken by another user
        if (email) {
            const existingUser = await User.findOne({ 
                email, 
                _id: { $ne: req.user.id } 
            });
            if (existingUser) {
                return res.status(400).json({ message: 'Email is already taken' });
            }
        }
        
        // Build profile fields
        const profileFields = {};
        if (fullName) profileFields.fullName = fullName;
        if (username) profileFields.username = username;
        if (email) profileFields.email = email;
        if (bio !== undefined) profileFields.bio = bio;
        if (avatar) profileFields.avatar = avatar;
        
        // Update user
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: profileFields },
            { new: true }
        ).select('-password');
        
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;