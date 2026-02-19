const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    id: Number,
    missionId: Number,
    title: String,
    type: String,
    status: { type: String, default: 'pending' },
    projectTitle: String,
    description: String,
    feedback: String,
    link: String,
    submittedBy: String,
    submittedByRole: String,
    dept: String,
    date: { type: Date, default: Date.now },
    content: String,
    progress: Number,
    attachments: Array,
    reportHistory: Array,
    priority: String
});

module.exports = mongoose.model('Report', reportSchema);
