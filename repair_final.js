const mongoose = require('mongoose');

async function repairFinal() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const db = mongoose.connection.db;
        const missions = db.collection('missions');

        // 1. Find the WEB project by title
        const web = await missions.findOne({ title: /WEB/i });

        if (web) {
            console.log('Found WEB project. Ensuring correct fields...');
            await missions.updateOne(
                { _id: web._id },
                {
                    $set: {
                        type: 'project',
                        dept: 'IT',
                        status: 'planning'
                    },
                    $unset: { projectId: "" } // Ensure it's a top-level project
                }
            );

            // 2. Ensure its tasks are also in IT dept
            await missions.updateMany(
                { projectId: web.id },
                { $set: { dept: 'IT', type: 'task' } }
            );

            console.log('Repair done.');
        } else {
            console.log('WEB project not found. Creating it...');
            const id = Date.now();
            await missions.insertOne({
                id: id,
                title: 'WEB',
                description: 'ไม่มีรายละเอียดระบุไว้',
                status: 'planning',
                progress: 0,
                type: 'project',
                dept: 'IT',
                createdAt: new Date(),
                deadline: new Date(Date.now() + 86400000 * 3)
            });
            console.log('Created WEB project.');
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

repairFinal();
