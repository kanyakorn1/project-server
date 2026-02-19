const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema({
    id: Number,
    title: String,
    description: String,
    priority: { type: String, default: 'Medium' },
    progress: { type: Number, default: 0 },
    status: { type: String, default: 'planning' },
    staffName: String,
    assignee: String,
    staffId: String,
    dept: String,
    type: { type: String, default: 'task' },
    projectId: Number,
    projectTitle: String,
    projectDesc: String,
    projectDeadline: Date,
    projectProgress: Number,
    createdAt: { type: Date, default: Date.now },
    deadline: Date,
    comments: [{
        text: String,
        sender: String,
        createdAt: { type: Date, default: Date.now }
    }],
    editRequested: { type: Boolean, default: false },
    // KPI Fields
    qualityRating: { type: Number, default: 0 }, // 1-5
    difficulty: { type: Number, default: 3 }, // 1-5
    actualHours: { type: Number, default: 0 },
    estimatedHours: { type: Number, default: 8 },
    completedAt: Date
});

module.exports = mongoose.model('Mission', missionSchema);
