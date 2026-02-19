const mongoose = require('mongoose');

async function fullRestore() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        const db = mongoose.connection.db;
        const missions = db.collection('missions');

        // Clear and restore with IT department
        await missions.deleteMany({});

        const now = new Date();
        const webId = 1770712104595;

        const data = [
            // WEB Project
            {
                id: webId,
                title: 'WEB',
                description: 'โครงการพัฒนาเว็บไซต์หลักบริษัท',
                status: 'completed',
                progress: 100,
                type: 'project',
                dept: 'IT',
                createdAt: now,
                deadline: new Date(now.getTime() + 86400000 * 5)
            },
            {
                id: webId + 1,
                title: 'Backend API Development',
                projectId: webId,
                progress: 100,
                status: 'completed',
                type: 'task',
                dept: 'IT',
                createdAt: now
            },
            {
                id: webId + 2,
                title: 'Frontend UI Implementation',
                projectId: webId,
                progress: 100,
                status: 'completed',
                type: 'task',
                dept: 'IT',
                createdAt: now
            },
            // Cyber Shield (as Project)
            {
                id: 201,
                title: 'Operation: Cyber Shield',
                description: 'Secure main server infrastructure.',
                priority: 'High',
                progress: 45,
                status: 'active',
                type: 'project',
                dept: 'IT',
                createdAt: now,
                deadline: new Date(now.getTime() + 86400000 * 7)
            },
            // Hydra Deployment (as Project)
            {
                id: 202,
                title: 'Project: Hydra Deployment',
                description: 'Deploy microservices.',
                priority: 'Critical',
                progress: 10,
                status: 'planning',
                type: 'project',
                dept: 'IT',
                createdAt: now,
                deadline: new Date(now.getTime() + 86400000 * 14)
            }
        ];

        await missions.insertMany(data);
        console.log('Restored 3 projects and 2 subtasks for IT department.');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fullRestore();
