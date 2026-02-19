const mongoose = require('mongoose');
const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const missionSchema = new mongoose.Schema({
    id: Number,
    deadline: Date,
    dueDate: Date // temporary to read it
}, { strict: false });

const Mission = mongoose.model('Mission', missionSchema);

async function migrate() {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB for migration...');

        const missions = await Mission.find({
            $or: [
                { deadline: { $exists: false } },
                { deadline: null }
            ]
        });

        console.log(`Found ${missions.length} missions without deadline.`);

        let updatedCount = 0;
        for (const mission of missions) {
            // Check if it has dueDate (raw data)
            const raw = mission.toObject();
            const dueDate = raw.dueDate;

            if (dueDate) {
                mission.deadline = dueDate;
                await mission.save();
                updatedCount++;
            }
        }

        console.log(`Migration completed. Updated ${updatedCount} missions.`);
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
