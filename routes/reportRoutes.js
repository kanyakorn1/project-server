const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/', reportController.getReports);
router.post('/', reportController.createReport);
router.put('/:id', reportController.updateReport);

module.exports = router;
