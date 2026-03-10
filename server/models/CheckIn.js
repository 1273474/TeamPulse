const mongoose = require('mongoose');

/**
 * CHECK-IN MODEL — The Privacy Core of TeamPulse
 * 
 * ⚠️ NOTICE: There is NO userId field here!
 * This is BY DESIGN — it's impossible to trace a check-in
 * back to a specific user, even with direct database access.
 * 
 * Interview answer: "We designed for privacy from the ground up.
 * The CheckIn schema has no user reference, making it impossible
 * to trace submissions to individuals even with database access."
 */

const checkInSchema = new mongoose.Schema({
    teamId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },
    mood: {
        type: Number,
        required: [true, 'Mood rating is required'],
        min: 1,
        max: 5
    },
    goingWell: {
        type: String,
        trim: true,
        maxlength: 500
    },
    blockers: {
        type: String,
        trim: true,
        maxlength: 500
    },
    weekNumber: {
        type: Number,
        required: true
    },
    yearNumber: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

checkInSchema.index({ teamId: 1, weekNumber: 1, yearNumber: 1 });

module.exports = mongoose.model('CheckIn', checkInSchema);
