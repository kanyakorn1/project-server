const mongoose = require('mongoose');

async function ensureWebProject() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        console.log('Connected to DB');

        const db = mongoose.connection.db;
        const missions = db.collection('missions');

        // 1. Check if WEB project exists
        let web = await missions.findOne({ title: /WEB/i, projectId: { $exists: false } });

        if (!web) {
            console.log('Creating WEB project...');
            const id = Date.now();
            await missions.insertOne({
                id: id,
                title: 'WEB',
                description: 'ไม่มีรายละเอียดระบุไว้',
                status: 'planning',
                progress: 0,
                type: 'project',
                createdAt: new Date(),
                deadline: new Date(Date.now() + 86400000 * 3)
            });
            web = await missions.findOne({ id: id });
        }

        // 2. Ensure 2 tasks at 100%
        console.log('Ensuring 2 tasks for WEB project...');
        const existingTasks = await missions.find({ projectId: web.id }).toArray();
        if (existingTasks.length < 2) {
            const tasksToAdd = 2 - existingTasks.length;
            for (let i = 0; i < tasksToAdd; i++) {
                await missions.insertOne({
                    id: Date.now() + i + 1000,
                    title: `Task ${i + 1} for WEB`,
                    projectId: web.id,
                    progress: 100,
                    status: 'completed',
                    type: 'task',
                    createdAt: new Date()
                });
            }
        } else {
            // Update all to 100%
            await missions.updateMany({ projectId: web.id }, { $set: { progress: 100, status: 'completed' } });
        }

        // 3. Recalculate WEB progress
        const tasks = await missions.find({ projectId: web.id }).toArray();
        const total = tasks.reduce((sum, t) => sum + (t.progress || 0), 0);
        const avg = Math.round(total / tasks.length);

        await missions.updateOne({ _id: web._id }, { $set: { progress: avg } });
        console.log(`WEB project progress updated to ${avg}%`);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

ensureWebProject();
