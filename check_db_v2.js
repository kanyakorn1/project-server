const mongoose = require('mongoose');

async function check() {
    try {
        console.log('Connecting...');
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db', {
            serverSelectionTimeoutMS: 5000
        });
        console.log('Connected.');
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        const missions = mongoose.connection.db.collection('missions');
        const count = await missions.countDocuments();
        console.log('Mission count:', count);

        const sample = await missions.find({}).limit(5).toArray();
        console.log('Sample Missions:', JSON.stringify(sample, null, 2));

        process.exit(0);
    } catch (err) {
        console.error('FAILED:', err);
        process.exit(1);
    }
}

check();
