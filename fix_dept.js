const mongoose = require('mongoose');

async function fixDepartment() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        console.log('Connected to DB');

        const db = mongoose.connection.db;
        const missions = db.collection('missions');

        // Update all missions that don't have a department to 'IT' 
        // (matching what we see in the user's screenshot)
        const result = await missions.updateMany(
            { $or: [{ dept: { $exists: false } }, { dept: "" }, { dept: null }] },
            { $set: { dept: 'IT' } }
        );

        console.log(`Updated ${result.modifiedCount} missions to department 'IT'`);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fixDepartment();
