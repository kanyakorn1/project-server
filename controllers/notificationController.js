const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
    try {
        const { role, user, dept } = req.query;
        let query = {};
        const conditions = [];

        if (role) {
            // Find notifications for role. If dept is provided, only roles in that dept OR global roles (null dept)
            if (dept) {
                conditions.push({ targetRole: role, $or: [{ dept: dept }, { dept: { $exists: false } }, { dept: '' }] });
            } else {
                conditions.push({ targetRole: role });
            }
        }
        if (user) conditions.push({ targetUser: user });
        conditions.push({ targetRole: 'all' });

        if (conditions.length > 0) query = { $or: conditions };

        const notis = await Notification.find(query).sort({ createdAt: -1 });
        res.json(notis);
    } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.ackNotification = async (req, res) => {
    try {
        const { id } = req.body;
        await Notification.deleteOne({ id });
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
};
