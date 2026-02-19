const mongoose = require('mongoose');

async function testApiLogic() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const db = mongoose.connection.db;

        const query = { type: 'project', dept: 'IT' };
        const results = await db.collection('missions').find(query).toArray();

        console.log(`Results for type=project, dept=IT: ${results.length}`);
        results.forEach(r => console.log(` - ${r.title}`));

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

testApiLogic();
