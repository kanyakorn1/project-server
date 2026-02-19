const TeamMember = require('../models/TeamMember');
const User = require('../models/User');

exports.getTeam = async (req, res) => {
    try {
        const { dept } = req.query;
        let query = {};
        if (dept) query.dept = dept;
        const team = await TeamMember.find(query);
        res.json(team);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.createTeamMember = async (req, res) => {
    try {
        const { staffId, password, name, role, dept } = req.body;
        const newUser = new User({
            id: Date.now(),
            username: staffId,
            staffId,
            password,
            role: role || 'Wait for setup',
            isActivated: false
        });
        await newUser.save();

        const newMember = new TeamMember({
            id: Date.now(),
            name: name || '',
            staffId,
            role: role || '',
            dept: dept || '',
            joinedDate: new Date()
        });
        await newMember.save();
        res.json(newMember);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.updateTeamMember = async (req, res) => {
    try {
        const { staffId } = req.params;
        const member = await TeamMember.findOneAndUpdate({ staffId }, { $set: req.body }, { new: true });
        if (member) res.json(member);
        else res.status(404).json({ message: 'Member not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
};
exports.deleteTeamMember = async (req, res) => {
    try {
        const { staffId } = req.params;
        console.log(`[TEAM] Request to DELETE staff: ${staffId}`);
        await TeamMember.findOneAndDelete({ staffId });
        // Also delete the user login record
        await User.findOneAndDelete({ staffId });
        // Also delete any pending activation requests if they exist
        const ActivationRequest = require('../models/ActivationRequest');
        await ActivationRequest.deleteMany({ staffId });

        res.json({ success: true, message: 'ลบข้อมูลพนักงานเรียบร้อยแล้ว' });
    } catch (e) {
        res.status(500).json({ success: false, error: e.message });
    }
};
