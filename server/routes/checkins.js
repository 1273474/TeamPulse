const express = require('express');
const CheckIn = require('../models/CheckIn');
const Team = require('../models/Team');
const { protect } = require('../middleware/auth');
const { getWeekNumber, getYearNumber, getCurrentPeriod } = require('../utils/weekHelpers');

const router = express.Router();

router.use(protect);

// POST /api/checkins - Submit an anonymous check-in
router.post('/', async (req, res) => {
    try {
        const { mood, goingWell, blockers } = req.body;

        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must join a team before submitting check-ins' });
        }

        if (!mood || mood < 1 || mood > 5) {
            return res.status(400).json({ message: 'Mood must be between 1 and 5' });
        }

        const weekNumber = getWeekNumber();
        const yearNumber = getYearNumber();

        const checkIn = await CheckIn.create({
            teamId: req.user.teamId,
            mood,
            goingWell: goingWell || undefined,
            blockers: blockers || undefined,
            weekNumber,
            yearNumber
        });

        res.status(201).json({
            message: 'Check-in submitted anonymously! 🎉',
            checkIn: {
                mood: checkIn.mood,
                weekNumber: checkIn.weekNumber,
                yearNumber: checkIn.yearNumber
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/checkins/trends - Get aggregated mood trends for your team
router.get('/trends', async (req, res) => {
    try {
        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must join a team first' });
        }

        const team = await Team.findById(req.user.teamId);
        const threshold = team.settings.anonymityThreshold;

        const trends = await CheckIn.aggregate([
            { $match: { teamId: req.user.teamId } },
            {
                $group: {
                    _id: { week: '$weekNumber', year: '$yearNumber' },
                    avgMood: { $avg: '$mood' },
                    totalResponses: { $sum: 1 },
                    moodDistribution: {
                        $push: '$mood'
                    }
                }
            },
            { $sort: { '_id.year': -1, '_id.week': -1 } },
            { $limit: 12 } // Last 12 weeks
        ]);

        const safeTrends = trends.map(t => {
            if (t.totalResponses < threshold) {
                return {
                    week: t._id.week,
                    year: t._id.year,
                    avgMood: null,
                    totalResponses: t.totalResponses,
                    belowThreshold: true,
                    message: `Need ${threshold - t.totalResponses} more responses to show data`
                };
            }
            return {
                week: t._id.week,
                year: t._id.year,
                avgMood: Math.round(t.avgMood * 10) / 10,
                totalResponses: t.totalResponses,
                belowThreshold: false
            };
        });

        res.json({
            trends: safeTrends,
            currentWeek: getWeekNumber(),
            currentYear: getYearNumber(),
            anonymityThreshold: threshold
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/checkins/status - Has the current user checked in this period?
router.get('/status', async (req, res) => {
    try {
        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must join a team first' });
        }

        const team = await Team.findById(req.user.teamId);
        const { weekNumber, yearNumber } = getCurrentPeriod(team.settings.checkInFrequency);

        const totalCheckIns = await CheckIn.countDocuments({
            teamId: req.user.teamId,
            weekNumber,
            yearNumber
        });

        const totalMembers = team.members.length;

        res.json({
            currentPeriod: { weekNumber, yearNumber },
            frequency: team.settings.checkInFrequency,
            totalCheckIns,
            totalMembers,
            responseRate: totalMembers > 0
                ? Math.round((totalCheckIns / totalMembers) * 100)
                : 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
