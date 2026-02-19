const Report = require('../models/Report');
const Mission = require('../models/Mission');
const Notification = require('../models/Notification');

exports.getReports = async (req, res) => {
    try {
        const { type, missionId, status, dept, submittedBy, role } = req.query;

        // Sanitize inputs
        const cleanName = (submittedBy || '').trim();
        const cleanDept = (dept || '').trim();
        const cleanRole = (role || '').toLowerCase();

        let query = {};
        if (type) query.type = type;
        if (missionId) query.missionId = Number(missionId);

        // Case-insensitive status matching
        if (status) {
            query.status = { $regex: new RegExp(status.trim(), 'i') };
        }

        // REFINED HIERARCHICAL LOGIC
        const nameRegex = cleanName ? { $regex: new RegExp(`^${cleanName}$`, 'i') } : null;
        const deptRegex = cleanDept ? { $regex: new RegExp(`^${cleanDept}$`, 'i') } : null;

        if (cleanRole === 'staff') {
            query.submittedBy = nameRegex;
        } else if (cleanRole === 'pm') {
            query.$or = [
                { submittedBy: nameRegex },
                { submittedByRole: /staff/i, dept: deptRegex }
            ];
        } else if (cleanRole === 'lead') {
            // Lead sees own (even if manager cleared dept) OR PMs in their dept
            query.$or = [
                { submittedBy: nameRegex },
                { submittedByRole: /pm/i, dept: deptRegex }
            ];
        } else if (cleanRole === 'manager') {
            query.submittedByRole = /lead/i;
        } else {
            // Fallback for direct identity queries
            if (cleanName) query.submittedBy = nameRegex;
            if (cleanDept && !query.submittedBy) query.dept = deptRegex;
        }

        const reports = await Report.find(query).sort({ date: -1 });
        res.json(reports);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.createReport = async (req, res) => {
    try {
        const newReport = new Report({
            id: Date.now(),
            date: new Date(),
            status: 'pending',
            ...req.body
        });
        await newReport.save();

        // Notify relevant roles (Lead, PM, Manager)
        const targetRoles = ['pm', 'lead', 'manager'];
        for (const role of targetRoles) {
            await new Notification({
                id: Date.now() + Math.floor(Math.random() * 1000),
                message: `New Report: "${newReport.title}" from ${newReport.submittedBy}`,
                targetRole: role,
                dept: newReport.dept,
                createdAt: new Date()
            }).save();
        }

        if (newReport.missionId && newReport.type === 'task') {
            const mission = await Mission.findOne({ id: newReport.missionId });
            if (mission) {
                if (req.body.progress !== undefined) mission.progress = parseInt(req.body.progress);
                else mission.progress = Math.min(100, (mission.progress || 0) + 10);

                if (mission.progress === 100) mission.status = 'review';
                await mission.save();

                if (mission.projectId) {
                    const pId = Number(mission.projectId);
                    const siblings = await Mission.find({
                        $or: [{ projectId: pId }, { projectId: String(pId) }],
                        type: { $ne: 'project' }
                    }).lean();

                    if (siblings.length > 0) {
                        const total = siblings.reduce((sum, t) => sum + (Number(t.progress) || 0), 0);
                        const avg = Math.round(total / siblings.length);
                        const allCompleted = siblings.every(t => t.status === 'completed');

                        // Update project progress
                        const projectUpdate = { progress: avg };
                        if (avg === 100 && !allCompleted) {
                            projectUpdate.progress = 99; // Cap at 99 until PM confirms
                        }

                        // We DON'T auto-complete the project here because it lacks PM confirmation
                        // But we update the progress if it isn't already completed
                        await Mission.findOneAndUpdate(
                            { id: pId, type: 'project', status: { $ne: 'completed' } },
                            { $set: projectUpdate }
                        );
                    }
                }
            }
        }
        res.json({ success: true, report: newReport });
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.updateReport = async (req, res) => {
    try {
        // Runtime Schema Patch (In case server wasn't restarted)
        if (!Report.schema.paths.reportHistory) {
            Report.schema.add({ reportHistory: Array });
        }

        const report = await Report.findOne({ id: Number(req.params.id) });
        if (!report) return res.status(404).json({ message: 'Report not found' });

        // Check if this is a content update (Resubmission or Edit)
        // If content, title, or attachments are changing, save the OLD version to history
        if (req.body.content || req.body.title || req.body.attachments || req.body.description) {
            const historyEntry = {
                editedAt: new Date(),
                editedBy: req.body.submittedBy || 'Unknown',
                content: report.content,
                title: report.title,
                description: report.description,
                attachments: [...(report.attachments || [])], // Shallow copy attachments array
                status: report.status,
                feedback: report.feedback
            };

            // Push to history
            if (!report.reportHistory) report.reportHistory = [];
            report.reportHistory.push(historyEntry);
            report.markModified('reportHistory'); // Crucial for Mixed/Array type updates
        }

        // Update fields
        Object.assign(report, req.body);

        // Save
        await report.save();

        if (req.body.status === 'reviewed' || req.body.status === 'returned') {
            const notiMessage = req.body.status === 'reviewed'
                ? `รายงานเรื่อง "${report.title}" ได้รับการตรวจสอบแล้ว`
                : `รายงานเรื่อง "${report.title}" ถูกส่งคืนให้แก้ไข: ${req.body.feedback || ''}`;

            await new Notification({
                id: Date.now(),
                message: notiMessage,
                targetRole: report.submittedByRole || 'staff',
                targetUser: report.submittedBy,
                createdAt: new Date()
            }).save();
        }
        res.json(report);
    } catch (e) { res.status(500).json({ error: e.message }); }
};
