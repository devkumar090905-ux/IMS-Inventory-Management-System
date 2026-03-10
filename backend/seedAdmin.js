const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/ims_mearn';
        await mongoose.connect(mongoURI);
        console.log('MongoDB Connected to:', mongoURI);

        const username = 'admin';
        const password = 'admin123';

        // Delete existing admin to ensure clean state
        await User.deleteOne({ username });
        console.log('Old admin deleted (if existed)');

        const user = new User({
            username,
            password,
            role: 'superadmin'
        });

        await user.save();
        console.log('Admin user created successfully');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        process.exit();
    } catch (err) {
        console.error('Error seeding admin:', err);
        process.exit(1);
    }
};

seedAdmin();
