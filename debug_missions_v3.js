const mongoose = require('mongoose');

async function debugMissions() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const db = mongoose.connection.db;
        const missions = await db.collection('missions').find({}).toArray();

        console.log('--- ALL MISSIONS IN DB ---');
        missions.forEach(m => {
            console.log(`ID: ${m.id} | Title: "${m.title}" | Type: "${m.type}" | Dept: "${m.dept}" | PID: ${m.projectId}`);
        });

        console.log('\n--- FILTERED BY (type=project, dept=IT) ---');
        const filtered = missions.filter(m => m.type === 'project' && m.dept === 'IT');
        filtered.forEach(m => {
            console.log(`ID: ${m.id} | Title: "${m.title}"`);
        });

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

debugMissions();
