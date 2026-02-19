const ActivationRequest = require('../models/ActivationRequest');
const User = require('../models/User');
const TeamMember = require('../models/TeamMember');
const Notification = require('../models/Notification');

exports.getActivations = async (req, res) => {
    try {
        const { approverRole } = req.query;
        let query = {};
        if (approverRole) query.approverRole = approverRole;
        const requests = await ActivationRequest.find(query).sort({ date: -1 });
        res.json(requests);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.createActivation = async (req, res) => {
    try {
        const { staffId, name, role, dept, position } = req.body;
        const existing = await ActivationRequest.findOne({ staffId, status: 'pending' });
        if (existing) {
            Object.assign(existing, { name, role, dept, position, date: new Date() });
            await existing.save();
            return res.json(existing);
        }

        const approverRole = role === 'lead' ? 'manager' : 'lead';
        const newRequest = new ActivationRequest({
            id: Date.now(),
            staffId, name, role, dept, position,
            requestedBy: name,
            approverRole
        });
        await newRequest.save();

        await new Notification({
            id: Date.now(),
            message: `New Activation Request: ${name} (${role}) ขออนุมัติเข้าใช้งานระบบ`,
            targetRole: approverRole,
            createdAt: new Date()
        }).save();

        res.json(newRequest);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.updateActivation = async (req, res) => {
    try {
        const paramId = req.params.id;
        let request;
        if (paramId.match(/^[0-9a-fA-F]{24}$/)) request = await ActivationRequest.findById(paramId);
        if (!request && !isNaN(Number(paramId))) request = await ActivationRequest.findOne({ id: Number(paramId) });

        if (!request) return res.status(404).json({ message: 'Request not found' });

        Object.assign(request, req.body);
        await request.save();

        if (req.body.status === 'approved') {
            const user = await User.findOne({ $or: [{ username: request.staffId }, { staffId: request.staffId }] });
            if (user) {
                Object.assign(user, { isActivated: true, name: request.name, role: request.role, dept: request.dept, position: request.position });
                await user.save();

                const pureId = user.username.split('@')[0];
                const existingMember = await TeamMember.findOne({
                    $or: [{ staffId: user.username }, { staffId: pureId }]
                });

                if (existingMember) {
                    Object.assign(existingMember, { name: user.name, role: user.role, dept: user.dept, position: user.position });
                    await existingMember.save();
                } else {
                    await new TeamMember({
                        id: Date.now(),
                        name: user.name,
                        staffId: user.username,
                        role: user.role,
                        dept: user.dept,
                        position: user.position,
                        joinedDate: new Date()
                    }).save();
                }
            }
        }
        res.json(request);
    } catch (e) { res.status(500).json({ error: e.message }); }
};
