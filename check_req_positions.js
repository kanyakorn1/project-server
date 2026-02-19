const mongoose = require('mongoose');
async function run() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const db = mongoose.connection.db;
    const reqs = await db.collection('activationrequests').find({}).toArray();
    reqs.forEach(r => {
        if (r.position) {
            console.log(`Req Profile: ${r.name} (${r.staffId}), Position: ${r.position}`);
        }
    });
    process.exit();
}
run();
