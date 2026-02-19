const Mission = require('../models/Mission');
const Notification = require('../models/Notification');

exports.getMissions = async (req, res) => {
    try {
        const { type, projectId, assignee, staffName, dept } = req.query;
        let query = {};

        // SPECIAL A: Fetching Projects with "Participation" logic (for Staff)
        // If searching for projects AND a specific user is identified
        if (type === 'project' && (assignee || staffName || req.query.staffId)) {
            // 1. Find all active tasks for this user to identify relevant project IDs
            const userConditions = [];
            if (assignee) userConditions.push({ assignee }, { staffName: assignee });
            if (staffName) userConditions.push({ staffName });
            if (req.query.staffId) userConditions.push({ staffId: req.query.staffId });

            // Get tasks to find linked projects
            const userTasks = await Mission.find({
                type: { $ne: 'project' },
                $or: userConditions
            }).select('projectId projectTitle').lean();

            const pIds = userTasks.map(t => t.projectId).filter(id => id);
            const pTitles = userTasks.map(t => t.projectTitle).filter(t => t);

            // 2. Build Project Query: Match Dept OR Participating Projects
            const projectOrConditions = [];

            // Condition A: Matches Dept (if provided)
            if (dept) projectOrConditions.push({ dept: { $regex: new RegExp('^' + dept + '$', 'i') } });

            // Condition B: Matches Participation (ID)
            if (pIds.length > 0) projectOrConditions.push({ id: { $in: pIds } });

            // Condition C: Matches Participation (Title)
            if (pTitles.length > 0) {
                const titleRegexes = [...new Set(pTitles)].map(t => new RegExp(`^${t}$`, 'i'));
                projectOrConditions.push({ title: { $in: titleRegexes } });
            }

            query = {
                type: 'project',
                $or: projectOrConditions.length > 0 ? projectOrConditions : [{ _id: null }] // Return nothing if no match found
            };

        } else {
            // STANDARD LOGIC (Original)
            if (type) query.type = type;
            if (projectId) query.projectId = Number(projectId);
            if (dept) query.dept = { $regex: new RegExp(dept.trim(), 'i') };

            if (assignee || staffName || req.query.staffId) {
                query.$and = query.$and || [];
                const orConditions = [];
                if (assignee) orConditions.push({ assignee }, { staffName: assignee });
                if (staffName) orConditions.push({ staffName });
                if (req.query.staffId) orConditions.push({ staffId: req.query.staffId });
                query.$and.push({ $or: orConditions });
            }
        }

        // ULTIMATE BYPASS for Edit Requests: If requested, filter by it but respect other filters if possible
        if (req.query.editRequested === 'true' || req.query.editRequested === true) {
            query.editRequested = true;
        }

        console.log(`[DASHBOARD_DEBUG] Final Query:`, JSON.stringify(query));
        const missions = await Mission.find(query).lean();

        if (req.query.editRequested) {
            console.log(`[DASHBOARD_DEBUG] Edit Requests Found: ${missions.length}`);
            missions.forEach(m => console.log(` - ID: ${m.id}, Title: ${m.title}, Status: ${m.status}, EditReq: ${m.editRequested}`));
        }

        // 1. Map Projects by ID and Title
        // 2. Identify Titles that are 'completed' anywhere
        const rawIds = missions.filter(m => m.projectId).map(m => m.projectId);
        const rawTitles = missions.filter(m => m.projectTitle).map(m => m.projectTitle);
        const uniqueIds = [...new Set(rawIds)];
        const uniqueTitles = [...new Set(rawTitles)];

        if (uniqueIds.length > 0 || uniqueTitles.length > 0) {
            const queryIds = uniqueIds.reduce((acc, id) => {
                acc.push(id);
                if (typeof id === 'string' && !isNaN(Number(id))) acc.push(Number(id));
                if (typeof id === 'number') acc.push(String(id));
                return acc;
            }, []);

            const titleRegexes = uniqueTitles.map(t => new RegExp(`^${t}$`, 'i'));
            const projects = await Mission.find({
                $or: [
                    { id: { $in: [...new Set(queryIds)] } },
                    { title: { $in: titleRegexes }, type: { $ne: 'task' } }
                ]
            }).lean();

            const projectMap = {};
            const completedTitles = new Set();

            projects.forEach(p => {
                const sid = String(p.id);
                if (!projectMap[sid] || p.status === 'completed') {
                    projectMap[sid] = p;
                }

                if (p.title) {
                    const lowerTitle = p.title.toLowerCase().trim();
                    if (!projectMap[`TITLE_${lowerTitle}`] || p.status === 'completed') {
                        projectMap[`TITLE_${lowerTitle}`] = p;
                    }
                    if (p.status === 'completed') {
                        completedTitles.add(lowerTitle);
                    }
                }
            });

            missions.forEach(m => {
                const pid = m.projectId;
                const pTitle = (m.projectTitle || '').toLowerCase().trim();

                let p = projectMap[String(pid)] || projectMap[`TITLE_${pTitle}`];

                if (p) {
                    if (!m.projectId) m.projectId = p.id;
                    if (!m.projectTitle) m.projectTitle = p.title;
                    if (!m.projectDesc) m.projectDesc = p.description;
                    if (!m.projectDeadline) m.projectDeadline = p.deadline;
                    m.projectStatus = p.status;
                }

                if (pTitle && completedTitles.has(pTitle)) {
                    m.projectStatus = 'completed';
                }
            });
        }

        const projectsInList = missions.filter(m => !m.projectId);
        if (projectsInList.length > 0) {
            const projectIdsToCalc = projectsInList.map(p => p.id);
            const allSubTasks = await Mission.find({
                projectId: { $in: [...projectIdsToCalc, ...projectIdsToCalc.map(String)] }
            }).lean();

            projectsInList.forEach(project => {
                const myTasks = allSubTasks.filter(t => String(t.projectId) === String(project.id));
                if (myTasks.length > 0) {
                    const totalProgress = myTasks.reduce((sum, t) => sum + (t.progress || 0), 0);
                    const avg = Math.round(totalProgress / myTasks.length);
                    if (project.status !== 'completed') project.progress = avg;
                    else project.progress = 100;
                }
            });
        }

        res.json(missions);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.createMission = async (req, res) => {
    try {
        const missionData = {
            id: Date.now(),
            progress: 0,
            status: 'planning',
            createdAt: new Date(),
            ...req.body
        };
        const newMission = new Mission(missionData);
        await newMission.save();

        let msg = `New Mission: ${newMission.title}`;
        let targetRole = 'all';
        let targetUser = null;

        if (newMission.type === 'task') {
            msg = `คุณได้รับมอบหมายงานใหม่: ${newMission.title}`;
            targetUser = newMission.staffName;
            targetRole = 'staff';
        } else {
            msg = `เริ่มดำเนินการภารกิจยุทธศาสตร์: ${newMission.title}`;
            targetRole = 'pm';
        }

        await new Notification({
            id: Date.now() + 1,
            message: msg,
            targetRole,
            targetUser,
            createdAt: new Date()
        }).save();

        res.json(newMission);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.updateMission = async (req, res) => {
    try {
        const mid = Number(req.params.id);
        const updateData = { ...req.body };

        // 1. AUTO-CLEAR: If a task is marked as completed, ensure editRequested is cleared
        if (updateData.status === 'completed') {
            updateData.editRequested = false;
            updateData.completedAt = new Date();
        }

        const mission = await Mission.findOneAndUpdate({ id: mid }, updateData, { new: true });
        if (mission) {
            // 2. AUTO-PROJECT-SYNC: Check if we need to close or keep open the project
            if (mission.projectId && (mission.type === 'task' || mission.type === 'urgent')) {
                const pId = Number(mission.projectId);

                // Find all sibling tasks for this project
                const subTasks = await Mission.find({
                    $or: [
                        { projectId: pId },
                        { projectId: String(pId) }
                    ],
                    type: { $ne: 'project' }
                }).lean();

                if (subTasks.length > 0) {
                    const totalProgress = subTasks.reduce((sum, t) => sum + (Number(t.progress) || 0), 0);
                    const avgProgress = Math.round(totalProgress / subTasks.length);

                    // A project should only be 'completed' if ALL its sub-tasks are 'completed'
                    const allCompleted = subTasks.every(t => t.status === 'completed');

                    console.log(`[SYNC_DEBUG] Triggered by Mission: ${mission.id} | Project: ${pId} | Avg: ${avgProgress}% | AllDone: ${allCompleted}`);

                    const projectUpdate = {};

                    if (allCompleted) {
                        projectUpdate.status = 'completed';
                        projectUpdate.progress = 100;
                    } else {
                        projectUpdate.status = 'active';
                        projectUpdate.progress = Math.min(99, avgProgress); // Cap at 99 if not all completed

                        // BUT if average is 100 but not all are status:completed (maybe some are review), 
                        // we still keep it as 'active' but set progress to 99 to show it's almost done
                        if (avgProgress === 100 && !allCompleted) {
                            projectUpdate.progress = 99;
                        }
                    }

                    await Mission.findOneAndUpdate(
                        { id: pId, type: 'project' },
                        { $set: projectUpdate }
                    );
                }
            }

            if (req.body.status === 'completed') {
                await new Notification({
                    id: Date.now(),
                    message: `ภารกิจ "${mission.title}" เสร็จสิ้นโดย ${mission.staffName || 'พนักงาน'}`,
                    targetRole: 'pm',
                    createdAt: new Date()
                }).save();
            }
            res.json(mission);
        } else res.status(404).json({ message: 'Mission not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getMissionById = async (req, res) => {
    try {
        const mission = await Mission.findOne({ id: Number(req.params.id) });
        if (mission) res.json(mission);
        else res.status(404).json({ message: 'Mission not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.deleteMission = async (req, res) => {
    try {
        const result = await Mission.deleteOne({ id: Number(req.params.id) });
        if (result.deletedCount === 1) res.json({ message: 'ลบภารกิจเรียบร้อยแล้ว' });
        else res.status(404).json({ message: 'ไม่พบข้อมูลภารกิจ' });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.addComment = async (req, res) => {
    try {
        const { text, sender } = req.body;
        const mid = Number(req.params.id);

        const missionCheck = await Mission.findOne({ id: mid });
        if (!missionCheck) return res.status(404).json({ message: 'Mission not found' });

        let updateOps = {
            $push: { comments: { text, sender, createdAt: new Date() } },
            $set: { editRequested: true }
        };

        const mission = await Mission.findOneAndUpdate(
            { id: mid },
            updateOps,
            { new: true }
        );

        if (mission) {
            // AUTOMATIC STATUS SYNC: If this task is flagged for edit, the parent project MUST be 'active'
            if (mission.projectId) {
                await Mission.findOneAndUpdate(
                    { id: mission.projectId, type: 'project' },
                    { $set: { status: 'active' } }
                );
            }

            // Notify PM, Manager, and Lead about the comment
            const targetRoles = ['pm', 'manager', 'lead'];
            for (const role of targetRoles) {
                await new Notification({
                    id: Date.now() + Math.floor(Math.random() * 1000), // Ensure unique ID
                    message: `[แจ้งเตือน] ${sender} ได้เพิ่มความคิดเห็นในงาน "${mission.title}": ${text}`,
                    targetRole: role,
                    dept: mission.dept, // Better filtering for notifications too
                    createdAt: new Date()
                }).save();
            }

            // Also notify the assignee directly if they are not the sender
            if (mission.staffName && mission.staffName !== sender) {
                await new Notification({
                    id: Date.now() + Math.floor(Math.random() * 1000) + 5,
                    message: `[แจ้งเตือน] ${sender} ได้เพิ่มความคิดเห็นในงานของคุณ "${mission.title}": ${text}`,
                    targetRole: 'staff',
                    targetUser: mission.staffName,
                    dept: mission.dept,
                    createdAt: new Date()
                }).save();
            }

            res.json(mission);
        } else {
            res.status(404).json({ message: 'Mission not found' });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
};
