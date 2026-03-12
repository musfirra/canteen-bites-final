const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const menuItems = [
    {
        name: "Masala Dosa",
        description: "Crispy rice crepe served with flavorful potato masala, coconut chutney, and sambar.",
        price: 50,
        category: "breakfast",
        image: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?q=80&w=2000&auto=format&fit=crop",
        isAvailable: true,
        isVegetarian: true,
        isSpicy: true,
        preparationTime: 12,
        calories: 320,
        rating: 4.8,
        reviewCount: 124
    },
    {
        name: "Kerala Parotta & Veg Curry",
        description: "Multi-layered flaky parotta served with a rich and spicy mixed vegetable kurma.",
        price: 45,
        category: "main-course",
        image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=2000&auto=format&fit=crop",
        isAvailable: true,
        isVegetarian: true,
        isSpicy: true,
        preparationTime: 15,
        calories: 450,
        rating: 4.9,
        reviewCount: 210
    }
];

const users = [
    {
        name: 'Admin User',
        email: 'admin@canteen.com',
        password: 'password123',
        isAdmin: true,
    }
];

const importData = async () => {
    try {
        await MenuItem.deleteMany();
        await User.deleteMany();

        await MenuItem.insertMany(menuItems);
        await User.insertMany(users);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await MenuItem.deleteMany();
        // await User.deleteMany();

        console.log('Data Destroyed!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
