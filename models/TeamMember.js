const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    id: Number,
    name: String,
    code: String,
    seed: String,
    dept: String,
    position: String,
    staffId: String,
    role: String,
    performance: { type: Number, default: 0 },
    profile_url: String,
    joinedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TeamMember', teamSchema);
