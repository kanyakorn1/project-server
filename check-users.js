const mongoose = require('mongoose');
const mongoURI = 'mongodb://127.0.0.1:27017/projects-db';

const userSchema = new mongoose.Schema({ id: Number, username: String, password: { type: String, select: false }, role: String, name: String });
const User = mongoose.model('User', userSchema);

const check = async () => {
    try {
        await mongoose.connect(mongoURI);
        const users = await User.find({}).select('+password');
        console.log('USERS IN DB:');
        console.log(JSON.stringify(users, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
check();
