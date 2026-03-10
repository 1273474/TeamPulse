const mongoose = require('mongoose');
const crypto = require('crypto');

const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Team name is required'],
        trim: true
    },
    inviteCode: {
        type: String,
        unique: true
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    settings: {
        checkInFrequency: {
            type: String,
            enum: ['DAILY', 'WEEKLY'],
            default: 'WEEKLY'
        },
        anonymityThreshold: {
            type: Number,
            default: 3,  // Minimum responses before showing data (privacy!)
            min: 2
        },
        checkInDay: {
            type: String,
            enum: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
            default: 'FRIDAY'
        }
    },
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, {
    timestamps: true
});

teamSchema.pre('save', async function () {
    if (!this.inviteCode) {
        this.inviteCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    }
});

module.exports = mongoose.model('Team', teamSchema);
