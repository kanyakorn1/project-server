const mongoose = require('mongoose');
async function check() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const m = await mongoose.connection.db.collection('missions').findOne({ title: /WEB/i, projectId: { $exists: false } });
    if (m) {
        console.log(`WEB Project: ID=${m.id}, Title=${m.title}, Progress=${m.progress}%`);
        const tasks = await mongoose.connection.db.collection('missions').find({ projectId: m.id }).toArray();
        console.log(`Subtasks for WEB: ${tasks.length}`);
        tasks.forEach(t => console.log(`   Task: ${t.title}, Progress: ${t.progress}%`));
    } else {
        console.log('WEB Project not found');
    }
    process.exit();
}
check();
