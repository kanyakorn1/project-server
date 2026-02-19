const mongoose = require('mongoose');

async function repair() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const db = mongoose.connection.db;
        const missions = db.collection('missions');

        // 1. Ensure WEB project is 'project' type and 'IT' dept
        await missions.updateOne(
            { title: /WEB/i, projectId: { $exists: false } },
            { $set: { type: 'project', dept: 'IT' } }
        );

        // 2. Ensure its tasks are 'task' type and 'IT' dept
        const web = await missions.findOne({ title: /WEB/i, projectId: { $exists: false } });
        if (web) {
            await missions.updateMany(
                { projectId: web.id },
                { $set: { type: 'task', dept: 'IT' } }
            );
            console.log('WEB and its tasks repaired.');
        } else {
            console.log('WEB project not found to repair.');
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

repair();
