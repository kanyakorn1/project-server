const mongoose = require('mongoose');
async function check() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const m = await mongoose.connection.db.collection('missions').findOne({ title: /WEB/i, projectId: { $exists: false } });
    if (m) {
        console.log(`WEB_PROGRESS:${m.progress}%`);
    } else {
        console.log('WEB Project not found');
    }
    process.exit();
}
check();
