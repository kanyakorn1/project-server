const mongoose = require('mongoose');

async function fix() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/projects-db');
        console.log('Connected to DB');

        const missions = await mongoose.connection.db.collection('missions').find({}).toArray();

        // A project is something that has NO projectId
        const projects = missions.filter(m => !m.projectId);
        console.log(`Found ${projects.length} potential projects`);

        for (const project of projects) {
            const tasks = missions.filter(m => String(m.projectId) === String(project.id));
            if (tasks.length > 0) {
                const totalProgress = tasks.reduce((sum, t) => sum + (t.progress || 0), 0);
                const avg = Math.round(totalProgress / tasks.length);

                console.log(`Updating Project: "${project.title}" (ID: ${project.id}) | Subtasks: ${tasks.length} | New Progress: ${avg}%`);

                await mongoose.connection.db.collection('missions').updateOne(
                    { _id: project._id },
                    { $set: { progress: avg } }
                );
            } else {
                console.log(`Project: "${project.title}" (ID: ${project.id}) has no subtasks. Setting to 0 if undefined.`);
                if (project.progress === undefined) {
                    await mongoose.connection.db.collection('missions').updateOne(
                        { _id: project._id },
                        { $set: { progress: 0 } }
                    );
                }
            }
        }

        console.log('Database fix completed.');
    } catch (err) {
        console.error('Error during fix:', err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
}

fix();
