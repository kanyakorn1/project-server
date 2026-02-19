const mongoose = require('mongoose');
const connectDB = require('./config/db');

async function test() {
    console.log('Testing connection to remote MongoDB...');
    try {
        await connectDB();
        console.log('SUCCESS: Connected to remote MongoDB Atlas cluster!');
        process.exit(0);
    } catch (err) {
        console.error('FAILURE: Could not connect to MongoDB:', err.message);
        process.exit(1);
    }
}

test();
