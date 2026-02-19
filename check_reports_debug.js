
const mongoose = require('mongoose');
const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const reportSchema = new mongoose.Schema({
    id: Number,
    title: String,
    type: String, // daily, weekly, etc.
    submittedBy: String,
    submittedByRole: String,
    status: String,
    date: Date
});
const Report = mongoose.model('Report', reportSchema);

const check = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log('Connected to DB. Fetching reports...');
        const reports = await Report.find({}).sort({ date: -1 });

        console.log(`Found ${reports.length} total reports.`);

        console.log('--- RECENT REPORTS (Top 10) ---');
        reports.slice(0, 10).forEach(r => {
            console.log(`ID: ${r.id} | Title: ${r.title.substring(0, 20)} | Type: ${r.type} | By: ${r.submittedBy} | Role: "${r.submittedByRole}" | Status: ${r.status}`);
        });

        const leadReports = reports.filter(r => r.submittedByRole === 'lead');
        console.log(`\nTotal reports with role 'lead': ${leadReports.length}`);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
