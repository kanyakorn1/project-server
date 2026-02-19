const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/projects-db')
    .then(async () => {
        console.log('Connected to DB');
        const db = mongoose.connection.db;
        const missions = await db.collection('missions').find({}).toArray();

        console.log('--- MISSIONS DUMP ---');
        missions.forEach(m => {
            console.log(JSON.stringify(m));
        });
        console.log('---------------------');
        process.exit();
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
