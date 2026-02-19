const Mission = require('../models/Mission');
const Report = require('../models/Report');
const TeamMember = require('../models/TeamMember');

exports.getStats = async (req, res) => {
    try {
        // 1. ภารกิจปฏิบัติการ (Operation Missions) - Count all missions or strategic ones
        const activeMissions = await Mission.countDocuments({ status: { $ne: 'completed' } });

        // 2. ผลงานสำเร็จ (Completed Works) - Count missions with status 'completed'
        const completedMissions = await Mission.countDocuments({ status: 'completed' });

        // 3. เวลารวม (Total Time) - Mocked as 22h because there's no hours field in model yet
        // In a real app, you'd aggregate work hours from reports.
        const timeTracked = 22;

        // 4. กำลังพลรวม (Total Personnel) - Count team members
        const totalPersonnel = await TeamMember.countDocuments();

        // 5. งานด่วนวิกฤติ (Urgent/Critical Tasks) - Count missions with priority 'Critical'
        const pendingIssues = await Mission.countDocuments({ priority: 'Critical' });

        res.json({
            activeMissions,
            completedMissions,
            timeTracked,
            totalPersonnel,
            totalPersonnel,
            pendingIssues,
            totalSubTasks: await Mission.countDocuments({ type: 'task' }),
            totalProjects: await Mission.countDocuments({ type: 'project' }),
            kpiScore: await calculateKPI(req.query.dept) // New KPI Calculation
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Helper: Calculate KPI
async function calculateKPI(dept) {
    // 1. Fetch completed tasks (optionally filter by dept)
    const query = { status: 'completed' };
    if (dept) query.dept = dept;
    const tasks = await Mission.find(query);

    if (tasks.length === 0) return 0;

    // --- 1. ON-TIME (35 Pts) ---
    const onTimeCount = tasks.filter(t => t.completedAt && t.deadline && new Date(t.completedAt) <= new Date(t.deadline)).length;
    const onTimeRate = onTimeCount / tasks.length;
    const onTimeScore = onTimeRate * 35;

    // --- 2. QUALITY (25 Pts) ---
    // Avg quality rating (1-5)
    const totalQuality = tasks.reduce((sum, t) => sum + (t.qualityRating || 3), 0); // Default 3 if no rating
    const avgQuality = totalQuality / tasks.length;
    const qualityScore = (avgQuality / 5) * 25;

    // --- 3. ISSUE RATE (15 Pts) ---
    // Tasks that needed revision (editRequested was true at some point - simplified assumption: if editRequested is true now, but status is completed, it means it was fixed)
    // *Better logic*: We need a 'revisionCount' or 'hasRevisions' flag. Using 'editRequested' might be cleared on completion. 
    // For now, let's assume if 'comments' length > 0 typically implies conversation/edits. Or add a specific flag.
    // Let's rely on a hypothetical 'revisions' count or just use a placeholder logic:
    const issuesCount = tasks.filter(t => t.comments && t.comments.length > 2).length; // Dummy logic: >2 comments = issues
    const issueRate = issuesCount / tasks.length;
    const issueScore = (1 - issueRate) * 15;

    // --- 4. DIFFICULTY (15 Pts) ---
    const totalDifficulty = tasks.reduce((sum, t) => sum + (t.difficulty || 3), 0);
    const avgDifficulty = totalDifficulty / tasks.length;
    const difficultyScore = (avgDifficulty / 5) * 15;

    // --- 5. TIME EFFICIENCY (10 Pts) ---
    // Estimated vs Actual
    let totalTimeScore = 0;
    tasks.forEach(t => {
        const est = t.estimatedHours || 8;
        const act = t.actualHours || 8;
        let efficiency = est / (act || 1);
        if (efficiency > 1) efficiency = 1; // Cap at 1 (100%)
        totalTimeScore += (efficiency * 10);
    });
    const timeEfficiencyScore = totalTimeScore / tasks.length;

    // --- 6. BONUS (Max 10 Pts) ---
    // Ad-hoc/Urgent tasks
    let bonusScore = 0;
    tasks.forEach(t => {
        if (t.type === 'urgent') {
            // Level logic based on priority? (Simple assumption)
            if (t.priority === 'Low') bonusScore += 1; // Level 1
            else if (t.priority === 'Medium') bonusScore += 2; // Level 2
            else if (t.priority === 'High') bonusScore += 3; // Level 3
            else if (t.priority === 'Critical') bonusScore += 5; // Level 4
        }
    });
    if (bonusScore > 10) bonusScore = 10;

    // TOTAL
    const totalKPI = onTimeScore + qualityScore + issueScore + difficultyScore + timeEfficiencyScore + bonusScore;
    return Math.round(totalKPI);
}
