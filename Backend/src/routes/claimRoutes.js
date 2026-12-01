
const express = require('express');
const router = express.Router();

const {
  createClaims,
  getMyClaims,
  confirmReturn,
} = require('../controllers/claimController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Students and staff only
router.use(protect, authorize('student', 'staff'));

router.post('/', createClaims);

router.get('/mine', getMyClaims);

router.patch('/:id/confirm-return', confirmReturn);

module.exports = router;
