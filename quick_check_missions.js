const mongoose = require('mongoose');
const Mission = require('./models/Mission');
const connectDB = require('./config/db');

async function run() {
    await connectDB();
    console.log('--- PROJECTS ONLY ---');
    const missions = await Mission.find({ type: 'project' }).select('title status dept type').lean();
    console.log(JSON.stringify(missions, null, 2));
    process.exit(0);
}

run();
