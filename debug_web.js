const mongoose = require('mongoose');
async function debug() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const m = await mongoose.connection.db.collection('missions').findOne({ title: /WEB/i });
    console.log('WEB Project:', JSON.stringify(m));
    if (m) {
        const tasks = await mongoose.connection.db.collection('missions').find({ projectId: m.id }).toArray();
        console.log('Tasks for WEB:', JSON.stringify(tasks));
    }
    process.exit();
}
debug();
