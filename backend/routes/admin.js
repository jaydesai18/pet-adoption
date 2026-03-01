const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const Pet = require('../models/Pet');
const Application = require('../models/Application');
const User = require('../models/User');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalPets, availablePets, adoptedPets, pendingPets,
      totalApplications, pendingApplications, approvedApplications,
      totalUsers] = await Promise.all([
      Pet.countDocuments(),
      Pet.countDocuments({ status: 'available' }),
      Pet.countDocuments({ status: 'adopted' }),
      Pet.countDocuments({ status: 'pending' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'approved' }),
      User.countDocuments({ role: 'user' }),
    ]);

    const recentApplications = await Application.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('pet', 'name species photo')
      .populate('applicant', 'name email');

    res.json({
      success: true,
      stats: {
        pets: { total: totalPets, available: availablePets, adopted: adoptedPets, pending: pendingPets },
        applications: { total: totalApplications, pending: pendingApplications, approved: approvedApplications },
        users: { total: totalUsers },
      },
      recentApplications,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
