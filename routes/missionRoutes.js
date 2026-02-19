const express = require('express');
const router = express.Router();
const missionController = require('../controllers/missionController');

router.get('/', missionController.getMissions);
router.post('/', missionController.createMission);
router.get('/:id', missionController.getMissionById);
router.put('/:id', missionController.updateMission);
router.delete('/:id', missionController.deleteMission);
router.post('/:id/comment', missionController.addComment);

module.exports = router;
