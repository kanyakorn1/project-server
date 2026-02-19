const { MongoClient } = require('mongodb');

async function check() {
    const url = 'mongodb://127.0.0.1:27017';
    const client = new MongoClient(url);
    try {
        console.log('Connecting to MongoDB...');
        await client.connect();
        console.log('Connected.');
        const db = client.db('projects-db');
        const missions = await db.collection('missions').find({}).toArray();
        console.log(`FOUND ${missions.length} MISSIONS`);
        missions.forEach(m => {
            console.log(`- [${m.type}] ${m.title} (Dept: ${m.dept}, Status: ${m.status})`);
        });
    } catch (err) {
        console.error('ERROR:', err.message);
    } finally {
        await client.close();
    }
}

check();
