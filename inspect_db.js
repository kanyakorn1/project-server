const mongoose = require('mongoose');
async function run() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const db = mongoose.connection.db;
    const members = await db.collection('teammembers').find({}).limit(1).toArray();
    console.log('Sample Member:', JSON.stringify(members[0], null, 2));

    const users = await db.collection('users').find({}).limit(1).toArray();
    console.log('Sample User:', JSON.stringify(users[0], null, 2));

    process.exit();
}
run();
