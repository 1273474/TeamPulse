const mongoose = require('mongoose');

const kudosSchema = new mongoose.Schema({
    teamId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true
    },
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null  // null when anonymous
    },
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Recipient is required']
    },
    message: {
        type: String,
        required: [true, 'Kudos message is required'],
        trim: true,
        maxlength: 300
    },
    isAnonymous: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

kudosSchema.index({ teamId: 1, createdAt: -1 });

module.exports = mongoose.model('Kudos', kudosSchema);
