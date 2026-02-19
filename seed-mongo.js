const mongoose = require('mongoose');

const mongoURI = 'mongodb://127.0.0.1:27017/projects-db?compressors=zlib';

const userSchema = new mongoose.Schema({ id: Number, username: String, password: { type: String }, role: String, name: String });
const missionSchema = new mongoose.Schema({ id: Number, title: String, description: String, priority: String, progress: Number, status: String, staffName: String, type: String, createdAt: Date, deadline: Date });
const teamSchema = new mongoose.Schema({ id: Number, name: String, code: String, seed: String, dept: String, position: String, joinedDate: Date });
const notificationSchema = new mongoose.Schema({ id: Number, message: String, targetRole: String, targetUser: String, createdAt: Date });

const User = mongoose.model('User', userSchema);
const Mission = mongoose.model('Mission', missionSchema);
const TeamMember = mongoose.model('TeamMember', teamSchema);
const Notification = mongoose.model('Notification', notificationSchema);

const seedData = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Mission.deleteMany({});
        await TeamMember.deleteMany({});
        await Notification.deleteMany({});

        // Users
        await User.insertMany([
            { id: 1, username: "manager@corpx.com", password: "123", role: "manager", name: "Director Fury" },
            { id: 2, username: "staff@corpx.com", password: "123", role: "staff", name: "Agent 47" },
            { id: 3, username: "lead@corpx.com", password: "123", role: "lead", name: "Commander Shepard" }
        ]);

        // Team
        await TeamMember.insertMany([
            { id: 101, name: 'Somchai Rakngan', code: 'CX-1001', seed: 'Somchai', dept: 'IT', position: 'System Engineer', joinedDate: new Date() },
            { id: 102, name: 'Wipada Palern', code: 'CX-1002', seed: 'Wipa', dept: 'Marketing', position: 'Content Creator', joinedDate: new Date() },
            { id: 103, name: 'Mana Odton', code: 'CX-1003', seed: 'Mana', dept: 'Design', position: 'UX/UI Designer', joinedDate: new Date() }
        ]);

        // Missions
        await Mission.insertMany([
            { id: 201, title: 'Operation: Cyber Shield', description: 'Secure main server infrastructure.', priority: 'High', progress: 45, status: 'active', staffName: 'Somchai Rakngan', type: 'task', createdAt: new Date(), deadline: new Date(Date.now() + 86400000 * 7) },
            { id: 202, title: 'Project: Hydra Deployment', description: 'Deploy microservices.', priority: 'Critical', progress: 10, status: 'planning', staffName: 'Mana Odton', type: 'task', createdAt: new Date(), deadline: new Date(Date.now() + 86400000 * 14) }
        ]);

        // Notifications
        await Notification.insertMany([
            { id: 301, message: 'Welcome to Corp-X Mission Control!', targetRole: 'all', createdAt: new Date() },
            { id: 302, message: 'New mission assigned: Cyber Shield', targetRole: 'staff', targetUser: 'Somchai Rakngan', createdAt: new Date() }
        ]);

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
};

seedData();
