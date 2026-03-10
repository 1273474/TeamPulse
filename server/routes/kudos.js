const express = require('express');
const Kudos = require('../models/Kudos');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// POST /api/kudos - Send kudos to a teammate
router.post('/', async (req, res) => {
    try {
        const { toUserId, message, isAnonymous } = req.body;

        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must belong to a team' });
        }

        if (!toUserId || !message) {
            return res.status(400).json({ message: 'Recipient and message are required' });
        }

        if (toUserId === req.user._id.toString()) {
            return res.status(400).json({ message: "You can't send kudos to yourself!" });
        }

        const recipient = await User.findById(toUserId);
        if (!recipient || recipient.teamId?.toString() !== req.user.teamId.toString()) {
            return res.status(400).json({ message: 'Recipient is not on your team' });
        }

        const kudos = await Kudos.create({
            teamId: req.user.teamId,
            fromUserId: isAnonymous ? null : req.user._id,
            toUserId,
            message,
            isAnonymous: !!isAnonymous
        });

        const populated = await Kudos.findById(kudos._id)
            .populate('fromUserId', 'name')
            .populate('toUserId', 'name');

        const io = req.app.get('io');
        if (io) {
            io.to(`team:${req.user.teamId}`).emit('new-kudos', {
                _id: populated._id,
                from: populated.isAnonymous ? 'Anonymous' : populated.fromUserId?.name,
                to: populated.toUserId.name,
                message: populated.message,
                isAnonymous: populated.isAnonymous,
                createdAt: populated.createdAt
            });
        }

        res.status(201).json({
            message: `Kudos sent to ${recipient.name}! 🎉`,
            kudos: {
                _id: populated._id,
                from: populated.isAnonymous ? 'Anonymous' : populated.fromUserId?.name,
                to: populated.toUserId.name,
                message: populated.message,
                isAnonymous: populated.isAnonymous,
                createdAt: populated.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/kudos - Get team's kudos feed
router.get('/', async (req, res) => {
    try {
        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must belong to a team' });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;

        const kudos = await Kudos.find({ teamId: req.user.teamId })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('fromUserId', 'name')
            .populate('toUserId', 'name');

        const total = await Kudos.countDocuments({ teamId: req.user.teamId });

        const feed = kudos.map(k => ({
            _id: k._id,
            from: k.isAnonymous ? 'Anonymous' : k.fromUserId?.name,
            to: k.toUserId.name,
            message: k.message,
            isAnonymous: k.isAnonymous,
            createdAt: k.createdAt
        }));

        res.json({ kudos: feed, total, page, pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
