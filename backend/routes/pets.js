const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getPets, getPet, createPet, updatePet, deletePet, getBreeds,
} = require('../controllers/petController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const petValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('species').notEmpty().withMessage('Species is required'),
  body('breed').notEmpty().withMessage('Breed is required'),
  body('age').isNumeric().withMessage('Age must be a number'),
  body('gender').notEmpty().withMessage('Gender is required'),
  body('description').notEmpty().withMessage('Description is required'),
];

// Optional auth for get all (admin can see all statuses)
router.get('/', (req, res, next) => {
  // Try to authenticate but don't fail if no token
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    protect(req, res, next);
  } else {
    next();
  }
}, getPets);

router.get('/breeds', getBreeds);
router.get('/:id', getPet);
router.post('/', protect, adminOnly, upload.single('photo'), petValidation, createPet);
router.put('/:id', protect, adminOnly, upload.single('photo'), updatePet);
router.delete('/:id', protect, adminOnly, deletePet);

module.exports = router;
