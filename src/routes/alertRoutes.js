const express = require('express');
const router = express.Router();
const { getLowStockAlerts } = require('../controllers/alertController');

// Match the Bynry Specification: GET /api/companies/{company_id}/alerts/low-stock
router.get('/:company_id/alerts/low-stock', getLowStockAlerts);

module.exports = router;