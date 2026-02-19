const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/projects-db')
    .then(async () => {
        console.log('Connected to DB');
        const db = mongoose.connection.db;
        const missions = await db.collection('missions').find({}).toArray();

        // 1. Find the project "WEB"
        const project = missions.find(m => m.title && m.title.includes('WEB') && m.type !== 'task');

        if (project) {
            console.log('--- PROJECT FOUND ---');
            console.log(`ID: ${project.id} | Title: ${project.title} | Type: ${project.type} | Progress: ${project.progress}`);

            // 2. Find tasks for this project
            const tasks = missions.filter(m => String(m.projectId) === String(project.id));
            console.log(`--- TASKS FOUND: ${tasks.length} ---`);
            tasks.forEach(t => {
                console.log(`   Task ID: ${t.id} | Title: ${t.title} | PID: ${t.projectId} | Progress: ${t.progress} | Type: ${t.type}`);
            });
        } else {
            console.log('Project "WEB" not found or is marked as task');
            const projects = missions.filter(m => m.type !== 'task');
            console.log('Available Projects:', projects.map(p => p.title));
        }

        process.exit();
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
