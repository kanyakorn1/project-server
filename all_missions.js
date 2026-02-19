const mongoose = require('mongoose');

async function debug() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const missions = await mongoose.connection.db.collection('missions').find({}).toArray();

        console.log('--- ALL MISSIONS ---');
        missions.forEach(m => {
            console.log(`ID: ${m.id} | Type: ${m.type} | PID: ${m.projectId} | Title: ${m.title} | Progress: ${m.progress}`);
        });

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

debug();
