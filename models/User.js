const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    id: Number,
    username: String,
    password: { type: String, select: false },
    role: String,
    name: String,
    dept: String,
    position: String,
    staffId: String,
    profile_url: String,
    isActivated: { type: Boolean, default: false }
});

module.exports = mongoose.model('User', userSchema);
