const mongoose = require('mongoose');

const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const userSchema = new mongoose.Schema({
    id: Number,
    username: String,
    password: { type: String },
    role: String,
    name: String,
    dept: String,
    position: String,
    staffId: String,
    isActivated: { type: Boolean, default: false }
});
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
    joinedDate: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const TeamMember = mongoose.model('TeamMember', teamSchema);

const restore = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB for restoration...');

        const db = mongoose.connection.db;

        // 1. Get Activation Requests
        const requests = await db.collection('activationrequests').find({ status: 'approved' }).toArray();
        console.log(`Found ${requests.length} approved activation requests.`);

        for (const req of requests) {
            const staffId = req.staffId;
            const pureId = staffId.split('@')[0];

            // Ensure User exists
            let user = await User.findOne({ $or: [{ username: staffId }, { staffId: staffId }, { username: pureId }] });
            if (!user) {
                console.log(`Restoring User: ${req.name} (${staffId})`);
                user = new User({
                    id: Date.now() + Math.floor(Math.random() * 1000),
                    username: staffId,
                    staffId: staffId,
                    password: '123', // Default password if lost
                    role: req.role,
                    name: req.name,
                    dept: req.dept,
                    position: req.position || '',
                    isActivated: true
                });
                await user.save();
            }

            // Ensure TeamMember exists
            let member = await TeamMember.findOne({ $or: [{ staffId: staffId }, { staffId: pureId }] });
            if (!member) {
                console.log(`Restoring TeamMember: ${req.name} (${staffId})`);
                member = new TeamMember({
                    id: Date.now() + Math.floor(Math.random() * 1000),
                    name: req.name,
                    staffId: staffId,
                    role: req.role,
                    dept: req.dept,
                    position: req.position || user.position || '',
                    joinedDate: req.date || new Date()
                });
                await member.save();
            } else if (!member.position && req.position) {
                member.position = req.position;
                await member.save();
            }
        }

        // 2. Get data from database.json (as backup)
        const fs = require('fs');
        const path = require('path');
        const dbJsonPath = path.join(__dirname, 'database.json');
        if (fs.existsSync(dbJsonPath)) {
            const dbJson = JSON.parse(fs.readFileSync(dbJsonPath, 'utf8'));
            if (dbJson.team) {
                console.log(`Checking ${dbJson.team.length} members from database.json...`);
                for (const t of dbJson.team) {
                    let member = await TeamMember.findOne({ $or: [{ name: t.name }, { code: t.code }, { staffId: t.code }] });
                    if (!member) {
                        console.log(`Restoring Member from JSON: ${t.name}`);
                        member = new TeamMember({
                            id: t.id + 5000,
                            name: t.name,
                            code: t.code,
                            staffId: t.code,
                            seed: t.seed,
                            dept: t.dept,
                            position: t.position,
                            joinedDate: new Date()
                        });
                        await member.save();

                        // Also create user if not exists
                        let user = await User.findOne({ username: t.code });
                        if (!user) {
                            user = new User({
                                id: t.id + 5000,
                                username: t.code,
                                staffId: t.code,
                                password: '123',
                                role: 'staff',
                                name: t.name,
                                dept: t.dept,
                                position: t.position,
                                isActivated: true
                            });
                            await user.save();
                        }
                    } else {
                        // Update position if missing
                        if (!member.position && t.position) {
                            member.position = t.position;
                            await member.save();
                        }
                    }
                }
            }
        }

        console.log('Restoration completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Restoration failed:', err);
        process.exit(1);
    }
};

restore();
