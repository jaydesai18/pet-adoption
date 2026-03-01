const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('./models/User');
const Pet = require('./models/Pet');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany();
    await Pet.deleteMany();
    console.log('🗑️  Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@petadopt.com',
      password: 'admin123',
      role: 'admin',
    });

    // Create sample user
    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'user123',
      role: 'user',
      phone: '+1-555-0100',
      address: '123 Main St, Springfield',
    });

    // Create sample pets
    const pets = [
      { name: 'Buddy', species: 'Dog', breed: 'Golden Retriever', age: 2, gender: 'Male', description: 'Buddy is a friendly and energetic Golden Retriever who loves to play fetch and cuddle. He is great with kids and other pets.', vaccinated: true, neutered: true, color: 'Golden', weight: 30, status: 'available', photo: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400', addedBy: admin._id },
      { name: 'Whiskers', species: 'Cat', breed: 'Persian', age: 3, gender: 'Female', description: 'Whiskers is a calm and affectionate Persian cat. She loves to lounge in sunny spots and be gently groomed.', vaccinated: true, neutered: true, color: 'White', weight: 4, status: 'available', photo: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400', addedBy: admin._id },
      { name: 'Max', species: 'Dog', breed: 'German Shepherd', age: 4, gender: 'Male', description: 'Max is a loyal and intelligent German Shepherd. He is well-trained, obedient, and protective. Great for active families.', vaccinated: true, neutered: false, color: 'Black and Tan', weight: 35, status: 'available', photo: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400', addedBy: admin._id },
      { name: 'Luna', species: 'Cat', breed: 'Siamese', age: 1, ageUnit: 'years', gender: 'Female', description: 'Luna is a playful and vocal Siamese kitten. She is curious, social, and loves interactive toys and window bird-watching.', vaccinated: true, neutered: true, color: 'Cream and Brown', weight: 3, status: 'available', photo: 'https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400', addedBy: admin._id },
      { name: 'Charlie', species: 'Dog', breed: 'Beagle', age: 3, gender: 'Male', description: 'Charlie is a cheerful and curious Beagle. He loves outdoor adventures and sniffing everything. Very social and good with children.', vaccinated: true, neutered: true, color: 'Tricolor', weight: 12, status: 'available', photo: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400', addedBy: admin._id },
      { name: 'Bella', species: 'Dog', breed: 'Poodle', age: 5, gender: 'Female', description: 'Bella is an elegant and intelligent Poodle. She knows many tricks, is hypoallergenic, and loves learning new things.', vaccinated: true, neutered: true, color: 'Apricot', weight: 8, status: 'available', photo: 'https://images.unsplash.com/photo-1616149926823-0f84e72ea79a?w=400', addedBy: admin._id },
      { name: 'Tweety', species: 'Bird', breed: 'Canary', age: 1, gender: 'Male', description: 'Tweety is a beautiful singing Canary. He fills the room with cheerful melodies every morning. Easy to care for, perfect for beginners.', vaccinated: false, neutered: false, color: 'Yellow', status: 'available', photo: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=400', addedBy: admin._id },
      { name: 'Oreo', species: 'Rabbit', breed: 'Holland Lop', age: 2, gender: 'Male', description: 'Oreo is an adorable Holland Lop rabbit with floppy ears. He loves fresh vegetables and gentle petting. Great apartment pet.', vaccinated: true, neutered: true, color: 'Black and White', weight: 2, status: 'available', photo: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400', addedBy: admin._id },
      { name: 'Milo', species: 'Dog', breed: 'Labrador Retriever', age: 1, gender: 'Male', description: 'Milo is an energetic Labrador puppy with boundless enthusiasm! He is learning basic commands and loves everyone he meets.', vaccinated: true, neutered: false, color: 'Black', weight: 15, status: 'available', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400', addedBy: admin._id },
    ];

    await Pet.insertMany(pets);
    console.log(`✅ Created ${pets.length} pets`);
    console.log('\n📋 Login Credentials:');
    console.log('Admin -> email: admin@petadopt.com | password: admin123');
    console.log('User  -> email: john@example.com   | password: user123');

    mongoose.disconnect();
    console.log('\n🎉 Database seeded successfully!');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedData();
