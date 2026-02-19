const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    id: Number,
    message: String,
    targetRole: String,
    targetUser: String,
    dept: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
