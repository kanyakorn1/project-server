const mongoose = require('mongoose');

const activationRequestSchema = new mongoose.Schema({
    id: Number,
    staffId: String,
    name: String,
    role: String,
    dept: String,
    position: String,
    requestedBy: String,
    approverRole: String,
    status: { type: String, default: 'pending' },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ActivationRequest', activationRequestSchema);
