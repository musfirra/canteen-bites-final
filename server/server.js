const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB().then(async () => {
    // Auto-seed if in-memory or empty
    if (process.env.NODE_ENV === 'development') {
        const User = require('./models/User');
        const count = await User.countDocuments();
        if (count === 0) {
            console.log('Database empty, seeding initial data...');
            // We can't easily run seeder.js as a script here without refactoring it, 
            // but we can just require the data and insert.
            const MenuItem = require('./models/MenuItem');

            const users = [
                {
                    name: 'Admin User',
                    email: 'admin@canteen.com',
                    password: 'password123',
                    isAdmin: true,
                }
            ];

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

            await User.create(...users);
            await MenuItem.insertMany(menuItems);
            console.log('Database seeded successfully!');
        }
    }
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.send('Canteen Bites API is running...');
});

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Error Middleware
app.use((err, req, res, next) => {
    console.error('SERVER ERROR:', err.stack);
    const statusCode = err.name === 'ValidationError' ? 400 : 500;
    res.status(statusCode).json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
