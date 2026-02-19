const express = require('express');
const router = express.Router();
const activationController = require('../controllers/activationController');

router.get('/', activationController.getActivations);
router.post('/', activationController.createActivation);
router.put('/:id', activationController.updateActivation);

module.exports = router;
