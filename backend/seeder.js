const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Request = require('./models/Request');
const Transaction = require('./models/Transaction');
const BalanceLog = require('./models/BalanceLog');
const connectDB = require('./config/db');

dotenv.config({ path: '../.env' });

connectDB();

const importData = async () => {
    try {
        await User.deleteMany();
        await Product.deleteMany();
        await Request.deleteMany();
        await Transaction.deleteMany();
        await BalanceLog.deleteMany();

        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('123456', salt);

        const users = await User.insertMany([
            {
                name: 'Stationery Admin',
                email: 'stationery@admin.com',
                password: password,
                role: 'stationeryAdmin',
                department: 'Stationery Dept',
                idCardBalance: 0
            },
            {
                name: 'Amenity Admin',
                email: 'amenity@admin.com',
                password: password,
                role: 'amenityAdmin',
                department: 'Finance Dept',
                idCardBalance: 0
            },
            {
                name: 'Student User',
                email: 'student@gmail.com',
                password: password,
                role: 'student',
                department: 'Computer Science',
                idCardBalance: 100
            }
        ]);

        const products = await Product.insertMany([
            {
                name: 'Blue Pen',
                category: 'Writing',
                price: 10,
                quantity: 50,
                description: 'Smooth writing blue pen',
                imageUrl: 'https://placehold.co/150x150?text=Blue+Pen'
            },
            {
                name: 'Notebook',
                category: 'Paper',
                price: 50,
                quantity: 100,
                description: '100 pages ruled notebook',
                imageUrl: 'https://placehold.co/150x150?text=Notebook'
            },
            {
                name: 'Marker',
                category: 'Writing',
                price: 25,
                quantity: 20,
                description: 'Permanent black marker',
                imageUrl: 'https://placehold.co/150x150?text=Marker'
            }
        ]);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
