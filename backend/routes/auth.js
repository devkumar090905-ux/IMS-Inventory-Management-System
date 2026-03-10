const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   POST api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        let user = await User.findOne({ username });
        if (!user) {
            console.log(`Login failed: User ${username} not found`);
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log(`Login failed: Password mismatch for user ${username}`);
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }
        console.log(`Login success for user: ${username}, role: ${user.role}`);

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: 360000 }, (err, token) => {
            if (err) throw err;
            res.json({
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    role: user.role
                }
            });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/auth/admins
// @desc    Get all admins (Superadmin only)
router.get('/admins', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    try {
        const admins = await User.find({ role: 'admin' }).select('-password');
        res.json(admins);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// @route   POST api/auth/register-admin
// @desc    Register a new admin (Superadmin only)
router.post('/register-admin', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    const { username, password } = req.body;
    try {
        let user = await User.findOne({ username });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = new User({ username, password, role: 'admin' });
        await user.save();
        res.json({ msg: 'Admin registered successfully' });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// @route   PUT api/auth/admins/:id
// @desc    Update admin (Superadmin only)
router.put('/admins/:id', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    const { username, password } = req.body;
    try {
        let user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        if (username) user.username = username;
        if (password) user.password = password; // The model should have a pre-save hook for hashing

        await user.save();
        res.json({ msg: 'Admin updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   DELETE api/auth/admins/:id
// @desc    Delete admin (Superadmin only)
router.delete('/admins/:id', auth, async (req, res) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ msg: 'Access denied: Superadmin only' });
    }
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Admin removed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
