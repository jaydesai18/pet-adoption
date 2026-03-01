const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    message: {
      type: String,
      required: [true, 'Please provide a message about why you want to adopt'],
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    homeType: {
      type: String,
      enum: ['House', 'Apartment', 'Condo', 'Other'],
      required: true,
    },
    hasYard: {
      type: Boolean,
      default: false,
    },
    otherPets: {
      type: String,
      trim: true,
    },
    experience: {
      type: String,
      enum: ['None', 'Some', 'Experienced'],
      required: true,
    },
    adminNote: {
      type: String,
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Prevent duplicate applications
applicationSchema.index({ pet: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
