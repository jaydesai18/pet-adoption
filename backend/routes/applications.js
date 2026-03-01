const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  submitApplication, getMyApplications, getAllApplications, reviewApplication,
} = require('../controllers/applicationController');
const { protect, adminOnly } = require('../middleware/auth');

router.post(
  '/',
  protect,
  [
    body('petId').notEmpty().withMessage('Pet ID is required'),
    body('message').notEmpty().withMessage('Message is required'),
    body('homeType').notEmpty().withMessage('Home type is required'),
    body('experience').notEmpty().withMessage('Experience level is required'),
  ],
  submitApplication
);

router.get('/my', protect, getMyApplications);
router.get('/', protect, adminOnly, getAllApplications);
router.put('/:id/review', protect, adminOnly, reviewApplication);

module.exports = router;
