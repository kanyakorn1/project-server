const mongoose = require('mongoose');
async function run() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const db = mongoose.connection.db;
    const members = await db.collection('teammembers').find({}).toArray();
    console.log('Total members:', members.length);
    members.forEach(m => {
        if (m.position) {
            console.log(`Member: ${m.name}, Position: ${m.position}`);
        }
    });
    process.exit();
}
run();
