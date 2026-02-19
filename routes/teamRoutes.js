const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');

router.get('/', teamController.getTeam);
router.post('/', teamController.createTeamMember);
router.put('/:staffId', teamController.updateTeamMember);
router.delete('/:staffId', teamController.deleteTeamMember);


module.exports = router;
