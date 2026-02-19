const mongoose = require('mongoose');
const Report = require('./models/Report');

async function check() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const count = await Report.countDocuments({});
        const returned = await Report.find({ status: /returned/i });
        console.log('--- DB CHECK ---');
        console.log('Total Reports:', count);
        console.log('Returned Reports:', returned.length);
        if (returned.length > 0) {
            returned.forEach(r => console.log(`- ID: ${r.id}, SubBy: ${r.submittedBy}, Dept: ${r.dept}`));
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
