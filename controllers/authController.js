const User = require('../models/User');
const TeamMember = require('../models/TeamMember');

exports.verifyStaff = async (req, res) => {
    try {
        const staffId = (req.body.staffId || '').trim();
        const password = (req.body.password || '').trim();

        console.log(`[VERIFY-STAFF] Attempting to verify ID: "${staffId}"`);

        const user = await User.findOne({
            $or: [
                { username: { $regex: new RegExp('^' + staffId + '$', 'i') } },
                { staffId: { $regex: new RegExp('^' + staffId + '$', 'i') } }
            ]
        }).select('+password');

        if (!user) {
            console.log(`[VERIFY-STAFF] User NOT FOUND for ID: "${staffId}"`);
            return res.status(401).json({ message: 'ไม่พบ Staff ID นี้ในระบบครับ โปรดตรวจสอบความถูกต้อง' });
        }

        if (user.password !== password) {
            console.log(`[VERIFY-STAFF] Password mismatch for "${staffId}".`);
            return res.status(401).json({ message: 'Staff ID หรือ Password ไม่ถูกต้อง ครับ' });
        }

        res.json({
            role: user.role,
            dept: user.dept,
            position: user.position,
            id: user.id
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.login = async (req, res) => {
    try {
        let { username, email, password } = req.body;
        let rawId = (username || email || '').trim();
        password = (password || '').trim();

        const pureId = rawId.split('@')[0];

        const user = await User.findOne({
            $or: [
                { username: rawId },
                { username: pureId },
                { staffId: rawId },
                { staffId: pureId }
            ]
        }).select('+password');

        if (!user) {
            return res.status(401).json({ message: 'ไม่พบชื่อผู้ใช้งานนี้ในระบบครับ โปรดตรวจสอบความถูกต้อง' });
        }

        if (user.password !== password) {
            return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้องครับ' });
        }

        if (user.role !== 'manager' && !user.isActivated) {
            return res.status(401).json({ message: 'บัญชีนี้ยังไม่ได้รับอนุมัติครับ โปรดรอหัวหน้าหรือผู้จัดการอนุมัติก่อนเข้าใช้งาน' });
        }

        let finalPosition = user.position;
        if (!finalPosition) {
            const member = await TeamMember.findOne({
                $or: [{ staffId: user.username }, { staffId: user.staffId }]
            });
            if (member && member.position) {
                finalPosition = member.position;
                user.position = finalPosition;
                await user.save();
            }
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                name: user.name,
                dept: user.dept,
                position: finalPosition
            }
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { id, username, name, password, position } = req.body;
        let user;

        if (id && !isNaN(Number(id))) {
            user = await User.findOne({ id: Number(id) }).select('+password');
        }

        if (!user && id && id.length === 24) {
            user = await User.findById(id).select('+password');
        }

        if (!user && username) {
            const pureId = username.split('@')[0];
            user = await User.findOne({
                $or: [
                    { username: username },
                    { username: pureId },
                    { staffId: username },
                    { staffId: pureId }
                ]
            }).select('+password');
        }

        if (!user) {
            return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้งานในระบบ เพื่อความปลอดภัยกรุณา Logout และ Login ใหม่อีกครั้งเพื่อรีเซ็ตเซสชันครับ' });
        }

        if (name) user.name = name;
        if (password) user.password = password;
        if (position !== undefined) user.position = position;
        if (req.body.profile_url !== undefined) user.profile_url = req.body.profile_url;

        await user.save();

        const pureId = user.username.split('@')[0];
        await TeamMember.updateMany(
            {
                $or: [
                    { staffId: user.username },
                    { staffId: pureId },
                    { staffId: user.staffId }
                ].filter(Boolean)
            },
            { $set: { name: user.name, position: user.position, profile_url: user.profile_url } }
        );

        res.json({ success: true, user: { username: user.username, name: user.name, role: user.role, position: user.position } });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
