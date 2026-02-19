const mongoose = require('mongoose');
const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const userSchema = new mongoose.Schema({
    id: Number,
    username: String,
    password: { type: String, select: false },
    role: String,
    name: String
});
const User = mongoose.model('User', userSchema);

const reportSchema = new mongoose.Schema({
    id: Number,
    submittedBy: String,
    submittedByRole: String,
    title: String
});
const Report = mongoose.model('Report', reportSchema);

const run = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to DB');

        const users = await User.find({});
        const userRoleMap = {};
        users.forEach(u => {
            if (u.name) userRoleMap[u.name] = u.role;
            if (u.username) userRoleMap[u.username] = u.role; // Just in case submittedBy is username
        });

        const reports = await Report.find({});
        let updatedCount = 0;

        for (const report of reports) {
            const correctRole = userRoleMap[report.submittedBy];
            if (correctRole && report.submittedByRole !== correctRole) {
                console.log(`Fixing Report ID ${report.id}: "${report.title}" submitted by ${report.submittedBy}. Role was "${report.submittedByRole}", setting to "${correctRole}"`);
                report.submittedByRole = correctRole;
                await report.save();
                updatedCount++;
            }
        }

        console.log(`Updated ${updatedCount} reports.`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

run();
