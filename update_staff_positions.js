const mongoose = require('mongoose');
async function run() {
    await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
    const db = mongoose.connection.db;
    const TeamMember = db.collection('teammembers');
    const User = db.collection('users');

    const updates = [
        { staffId: 'CX-4277', position: 'Front-end Developer' },
        { staffId: 'CX-4869', position: 'Back-end Developer' },
        { staffId: 'CX-7728', position: 'Full-stack Developer' }
    ];

    for (const up of updates) {
        await TeamMember.updateOne({ staffId: up.staffId }, { $set: { position: up.position } });
        await User.updateOne({ $or: [{ username: up.staffId }, { staffId: up.staffId }] }, { $set: { position: up.position } });
        console.log(`Updated ${up.staffId} to ${up.position}`);
    }
    process.exit();
}
run();
