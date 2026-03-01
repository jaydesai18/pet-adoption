const Pet = require('../models/Pet');
const { validationResult } = require('express-validator');

// @desc    Get all available pets (public) with search, filter, pagination
// @route   GET /api/pets
// @access  Public
exports.getPets = async (req, res) => {
  try {
    const { search, species, breed, minAge, maxAge, status, page = 1, limit = 9 } = req.query;

    const query = {};

    // Public sees only available pets unless admin
    if (!req.user || req.user.role !== 'admin') {
      query.status = 'available';
    } else if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { breed: { $regex: search, $options: 'i' } },
      ];
    }
    if (species) query.species = species;
    if (breed) query.breed = { $regex: breed, $options: 'i' };
    if (minAge !== undefined || maxAge !== undefined) {
      query.age = {};
      if (minAge !== undefined) query.age.$gte = Number(minAge);
      if (maxAge !== undefined) query.age.$lte = Number(maxAge);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Pet.countDocuments(query);
    const pets = await Pet.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      pets,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single pet
// @route   GET /api/pets/:id
// @access  Public
exports.getPet = async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ success: false, message: 'Pet not found' });
    res.json({ success: true, pet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create pet
// @route   POST /api/pets
// @access  Admin
exports.createPet = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const petData = { ...req.body, addedBy: req.user._id };
    if (req.file) {
      petData.photo = `/uploads/${req.file.filename}`;
    }
    const pet = await Pet.create(petData);
    res.status(201).json({ success: true, pet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update pet
// @route   PUT /api/pets/:id
// @access  Admin
exports.updatePet = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.photo = `/uploads/${req.file.filename}`;
    }
    const pet = await Pet.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!pet) return res.status(404).json({ success: false, message: 'Pet not found' });
    res.json({ success: true, pet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete pet
// @route   DELETE /api/pets/:id
// @access  Admin
exports.deletePet = async (req, res) => {
  try {
    const pet = await Pet.findByIdAndDelete(req.params.id);
    if (!pet) return res.status(404).json({ success: false, message: 'Pet not found' });
    res.json({ success: true, message: 'Pet deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all unique breeds
// @route   GET /api/pets/breeds
// @access  Public
exports.getBreeds = async (req, res) => {
  try {
    const breeds = await Pet.distinct('breed');
    res.json({ success: true, breeds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
