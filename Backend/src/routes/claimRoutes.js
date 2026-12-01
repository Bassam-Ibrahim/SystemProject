const express = require('express');
const router = express.Router();

const { createClaims, getMyClaims } = require('../controllers/claimController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Students and staff only
router.use(protect, authorize('student', 'staff'));

router.post('/', createClaims);
router.get('/mine', getMyClaims);

module.exports = router;
