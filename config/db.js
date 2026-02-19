const mongoose = require('mongoose');

const connectDB = async () => {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://db_project:kanyakorn%402546@cluster0.3ibcyq2.mongodb.net/projects-db?retryWrites=true&w=majority';

    try {
        const conn = await mongoose.connect(MONGO_URI);
        console.log(`[DB] Connected to MongoDB: ${conn.connection.host}`);
    } catch (err) {
        console.error('[DB] Connection Error:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
