const express = require('express');
const Team = require('../models/Team');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// POST /api/teams - Create a new team (creator becomes MANAGER)
router.post('/', async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Team name is required' });
        }

        if (req.user.teamId) {
            return res.status(400).json({ message: 'You already belong to a team. Leave it first.' });
        }

        const team = await Team.create({
            name,
            ownerId: req.user._id,
            members: [req.user._id]
        });

        await User.findByIdAndUpdate(req.user._id, {
            teamId: team._id,
            role: 'MANAGER'
        });

        res.status(201).json({
            message: 'Team created successfully!',
            team: {
                _id: team._id,
                name: team.name,
                inviteCode: team.inviteCode,
                settings: team.settings,
                memberCount: team.members.length
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/teams/join - Join a team with invite code
router.post('/join', async (req, res) => {
    try {
        const { inviteCode } = req.body;

        if (!inviteCode) {
            return res.status(400).json({ message: 'Invite code is required' });
        }

        if (req.user.teamId) {
            return res.status(400).json({ message: 'You already belong to a team. Leave it first.' });
        }

        const team = await Team.findOne({ inviteCode: inviteCode.toUpperCase() });
        if (!team) {
            return res.status(404).json({ message: 'Invalid invite code. No team found.' });
        }

        team.members.push(req.user._id);
        await team.save();

        await User.findByIdAndUpdate(req.user._id, { teamId: team._id });

        res.json({
            message: `Joined team "${team.name}" successfully!`,
            team: {
                _id: team._id,
                name: team.name,
                memberCount: team.members.length
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/teams/:id - Get team details
router.get('/:id', async (req, res) => {
    try {
        const team = await Team.findById(req.params.id)
            .populate('members', 'name email role')
            .populate('ownerId', 'name email');

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        if (!team.members.some(m => m._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ message: 'You are not a member of this team' });
        }

        res.json({ team });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PATCH /api/teams/:id/settings - Update team settings (MANAGER only)
router.patch('/:id/settings', requireRole('MANAGER', 'ADMIN'), async (req, res) => {
    try {
        const { checkInFrequency, anonymityThreshold, checkInDay } = req.body;

        const team = await Team.findById(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        if (team.ownerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only the team owner can update settings' });
        }

        if (checkInFrequency) team.settings.checkInFrequency = checkInFrequency;
        if (anonymityThreshold) team.settings.anonymityThreshold = anonymityThreshold;
        if (checkInDay) team.settings.checkInDay = checkInDay;

        await team.save();

        res.json({
            message: 'Team settings updated!',
            settings: team.settings
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/teams/:id/members - List team members
router.get('/:id/members', async (req, res) => {
    try {
        const team = await Team.findById(req.params.id)
            .populate('members', 'name email role');

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        if (!team.members.some(m => m._id.toString() === req.user._id.toString())) {
            return res.status(403).json({ message: 'You are not a member of this team' });
        }

        res.json({
            teamName: team.name,
            memberCount: team.members.length,
            members: team.members
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
