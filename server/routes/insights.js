const express = require('express');
const CheckIn = require('../models/CheckIn');
const Kudos = require('../models/Kudos');
const Team = require('../models/Team');
const { protect, requireRole } = require('../middleware/auth');
const { getWeekNumber, getYearNumber } = require('../utils/weekHelpers');

const router = express.Router();
router.use(protect);
router.use(requireRole('MANAGER', 'ADMIN'));

// GET /api/insights/summary - Team health summary
router.get('/summary', async (req, res) => {
    try {
        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must belong to a team' });
        }

        const teamId = req.user.teamId;
        const team = await Team.findById(teamId);
        const currentWeek = getWeekNumber();
        const currentYear = getYearNumber();

        const currentWeekCheckins = await CheckIn.aggregate([
            { $match: { teamId, weekNumber: currentWeek, yearNumber: currentYear } },
            {
                $group: {
                    _id: null,
                    avgMood: { $avg: '$mood' },
                    count: { $sum: 1 },
                    moods: { $push: '$mood' }
                }
            }
        ]);

        const prevWeek = currentWeek === 1 ? 52 : currentWeek - 1;
        const prevYear = currentWeek === 1 ? currentYear - 1 : currentYear;

        const prevWeekCheckins = await CheckIn.aggregate([
            { $match: { teamId, weekNumber: prevWeek, yearNumber: prevYear } },
            {
                $group: {
                    _id: null,
                    avgMood: { $avg: '$mood' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const current = currentWeekCheckins[0] || { avgMood: 0, count: 0, moods: [] };
        const previous = prevWeekCheckins[0] || { avgMood: 0, count: 0 };

        const healthScore = current.avgMood > 0
            ? Math.round((current.avgMood / 5) * 100)
            : 0;

        const moodChange = previous.avgMood > 0
            ? Math.round(((current.avgMood - previous.avgMood) / previous.avgMood) * 100)
            : 0;

        const responseRate = team.members.length > 0
            ? Math.round((current.count / team.members.length) * 100)
            : 0;

        const startOfWeek = new Date();
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const kudosCount = await Kudos.countDocuments({
            teamId,
            createdAt: { $gte: startOfWeek }
        });

        res.json({
            healthScore,
            currentWeek: {
                avgMood: current.avgMood ? Math.round(current.avgMood * 10) / 10 : null,
                responses: current.count,
                responseRate
            },
            comparison: {
                moodChange,
                trend: moodChange > 0 ? 'UP' : moodChange < 0 ? 'DOWN' : 'STABLE'
            },
            kudosThisWeek: kudosCount,
            teamSize: team.members.length
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/insights/alerts - Trend alerts for the team
router.get('/alerts', async (req, res) => {
    try {
        if (!req.user.teamId) {
            return res.status(400).json({ message: 'You must belong to a team' });
        }

        const teamId = req.user.teamId;
        const team = await Team.findById(teamId);
        const alerts = [];

        const recentTrends = await CheckIn.aggregate([
            { $match: { teamId } },
            {
                $group: {
                    _id: { week: '$weekNumber', year: '$yearNumber' },
                    avgMood: { $avg: '$mood' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': -1, '_id.week': -1 } },
            { $limit: 4 }
        ]);

        if (recentTrends.length >= 2) {
            const latest = recentTrends[0];
            const previous = recentTrends[1];

            const moodDrop = ((previous.avgMood - latest.avgMood) / previous.avgMood) * 100;
            if (moodDrop >= 20) {
                alerts.push({
                    type: 'MOOD_DROP',
                    severity: 'HIGH',
                    message: `⚠️ Team mood dropped ${Math.round(moodDrop)}% compared to last week`,
                    data: { current: Math.round(latest.avgMood * 10) / 10, previous: Math.round(previous.avgMood * 10) / 10 }
                });
            }

            const responseRate = (latest.count / team.members.length) * 100;
            if (responseRate < 50) {
                alerts.push({
                    type: 'LOW_PARTICIPATION',
                    severity: 'MEDIUM',
                    message: `📊 Only ${Math.round(responseRate)}% of your team checked in this week`,
                    data: { responses: latest.count, teamSize: team.members.length }
                });
            }

            const lowWeeks = recentTrends.filter(t => t.avgMood < 3.0).length;
            if (lowWeeks >= 3) {
                alerts.push({
                    type: 'BURNOUT_RISK',
                    severity: 'CRITICAL',
                    message: '🔴 Team mood has been below average for 3+ weeks — possible burnout risk',
                    data: { weeksBelow3: lowWeeks }
                });
            }
        }

        if (recentTrends.length > 0 && recentTrends[0].avgMood < 2.5) {
            alerts.push({
                type: 'LOW_MOOD',
                severity: 'HIGH',
                message: `😟 Current average mood is ${Math.round(recentTrends[0].avgMood * 10) / 10}/5 — team may need support`,
                data: { avgMood: Math.round(recentTrends[0].avgMood * 10) / 10 }
            });
        }

        if (recentTrends.length > 0 && recentTrends[0].avgMood >= 4.5) {
            alerts.push({
                type: 'HIGH_MORALE',
                severity: 'POSITIVE',
                message: `🎉 Team morale is excellent! Average mood: ${Math.round(recentTrends[0].avgMood * 10) / 10}/5`,
                data: { avgMood: Math.round(recentTrends[0].avgMood * 10) / 10 }
            });
        }

        res.json({
            alerts,
            alertCount: alerts.length,
            lastUpdated: new Date()
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
