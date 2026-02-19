const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/projects-db')
    .then(() => {
        console.log('Connected to MongoDB. Starting seed...');
        seedData();
    })
    .catch(err => {
        console.error('Connection Error:', err);
        process.exit(1);
    });

// --- SCHEMAS ---
// เพิ่มฟิลด์ deadline และตั้งค่าเริ่มต้นให้ createdAt
const userSchema = new mongoose.Schema({ id: Number, username: String, password: String, role: String, name: String });
const User = mongoose.model('User', userSchema);

const missionSchema = new mongoose.Schema({
    id: Number,
    title: String,
    desc: String,
    priority: String,
    progress: Number,
    status: String,
    staffCount: Number,
    createdAt: { type: Date, default: Date.now }, // วันที่สั่งงาน
    deadline: { type: Date, default: new Date('2026-02-03') } // กำหนดส่ง 3 ก.พ. 2569
});
const Mission = mongoose.model('Mission', missionSchema);

// ... (Schema อื่นๆ: Report, TeamMember, Notification เหมือนเดิม)
const reportSchema = new mongoose.Schema({ id: Number, missionId: Number, title: String, type: String, status: String, description: String, feedback: String, link: String, submittedBy: String, date: Date, content: String, attachments: Array });
const Report = mongoose.model('Report', reportSchema);

const teamSchema = new mongoose.Schema({ id: Number, name: String, code: String, seed: String, dept: String, position: String, joinedDate: Date });
const TeamMember = mongoose.model('TeamMember', teamSchema);

const notificationSchema = new mongoose.Schema({ id: Number, message: String, targetRole: String, createdAt: Date });
const Notification = mongoose.model('Notification', notificationSchema);

const DB_FILE = path.join(__dirname, 'database.json');

async function seedData() {
    try {
        // ล้างข้อมูลเก่าก่อนเพื่อให้ข้อมูลใหม่ที่เป็นระเบียบเข้าไปแทน (Optional)
        await Mission.deleteMany({});

        let dataToSeed = {};
        if (fs.existsSync(DB_FILE)) {
            const fileData = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
            dataToSeed = fileData;
        }

        // --- ปรับแต่งข้อมูล Mission ก่อน Insert ---
        if (dataToSeed.missions && dataToSeed.missions.length > 0) {
            const missionsWithDates = dataToSeed.missions.map(m => ({
                ...m,
                createdAt: m.createdAt ? new Date(m.createdAt) : new Date(), // ถ้าไม่มีให้ใช้วันนี้
                deadline: new Date('2026-02-03') // เปลี่ยนจาก TBD เป็น 3 ก.พ. 2569 ทั้งหมด
            }));

            await Mission.insertMany(missionsWithDates);
            console.log(`Inserted ${missionsWithDates.length} missions with updated dates.`);
        }

        // Insert ข้อมูลส่วนอื่นๆ ตามปกติ
        if (dataToSeed.users) await User.insertMany(dataToSeed.users);
        if (dataToSeed.team) await TeamMember.insertMany(dataToSeed.team);
        if (dataToSeed.reports) await Report.insertMany(dataToSeed.reports);
        if (dataToSeed.notifications) await Notification.insertMany(dataToSeed.notifications);

        console.log('Seed completed successfully with Thai Date format!');
        process.exit(0);
    } catch (e) {
        console.error('Seed Error:', e);
        process.exit(1);
    }
}