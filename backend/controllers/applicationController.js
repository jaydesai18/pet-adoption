const Application = require('../models/Application');
const Pet = require('../models/Pet');
const { validationResult } = require('express-validator');

// @desc    Submit adoption application
// @route   POST /api/applications
// @access  Private (User)
exports.submitApplication = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });

  const { petId, message, homeType, hasYard, otherPets, experience } = req.body;

  try {
    const pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ success: false, message: 'Pet not found' });
    if (pet.status !== 'available')
      return res.status(400).json({ success: false, message: 'This pet is not available for adoption' });

    const existing = await Application.findOne({ pet: petId, applicant: req.user._id });
    if (existing)
      return res.status(400).json({ success: false, message: 'You have already applied for this pet' });

    const application = await Application.create({
      pet: petId,
      applicant: req.user._id,
      message,
      homeType,
      hasYard,
      otherPets,
      experience,
    });

    // Set pet status to pending
    await Pet.findByIdAndUpdate(petId, { status: 'pending' });

    const populated = await Application.findById(application._id)
      .populate('pet', 'name species breed photo')
      .populate('applicant', 'name email');

    res.status(201).json({ success: true, application: populated });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'You have already applied for this pet' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private (User)
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('pet', 'name species breed photo status')
      .sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Admin
exports.getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .populate('pet', 'name species breed photo')
      .populate('applicant', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / Number(limit)), applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Review application (approve/reject)
// @route   PUT /api/applications/:id/review
// @access  Admin
exports.reviewApplication = async (req, res) => {
  const { status, adminNote } = req.body;
  if (!['approved', 'rejected'].includes(status))
    return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });

  try {
    const application = await Application.findById(req.params.id).populate('pet');
    if (!application)
      return res.status(404).json({ success: false, message: 'Application not found' });

    application.status = status;
    application.adminNote = adminNote || '';
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    await application.save();

    // Update pet status
    if (status === 'approved') {
      await Pet.findByIdAndUpdate(application.pet._id, { status: 'adopted' });
      // Reject all other pending applications for same pet
      await Application.updateMany(
        { pet: application.pet._id, _id: { $ne: application._id }, status: 'pending' },
        { status: 'rejected', adminNote: 'Another applicant was approved.' }
      );
    } else if (status === 'rejected') {
      // Check if there are other pending applications
      const otherPending = await Application.countDocuments({
        pet: application.pet._id,
        status: 'pending',
        _id: { $ne: application._id },
      });
      if (!otherPending) {
        await Pet.findByIdAndUpdate(application.pet._id, { status: 'available' });
      }
    }

    const updated = await Application.findById(application._id)
      .populate('pet', 'name species breed photo')
      .populate('applicant', 'name email');

    res.json({ success: true, application: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
