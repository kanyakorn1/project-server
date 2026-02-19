const mongoose = require('mongoose');
const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const Mission = mongoose.model('Mission', new mongoose.Schema({}));
const Report = mongoose.model('Report', new mongoose.Schema({}));
const User = mongoose.model('User', new mongoose.Schema({}));

const check = async () => {
    try {
        await mongoose.connect(mongoURI);
        const mc = await Mission.countDocuments();
        const rc = await Report.countDocuments();
        const uc = await User.countDocuments();
        console.log(`MISSIONS: ${mc}`);
        console.log(`REPORTS: ${rc}`);
        console.log(`USERS: ${uc}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
check();
