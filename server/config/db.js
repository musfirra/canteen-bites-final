const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
    try {
        let uri = process.env.MONGO_URI;

        // In development, if no MONGO_URI is set or it's just the default, try in-memory
        if (process.env.NODE_ENV === 'development') {
            try {
                // Try connecting to primary URI first with a short timeout
                await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
                console.log(`MongoDB Connected: ${mongoose.connection.host}`);
                return;
            } catch (err) {
                console.log('Primary MongoDB connection failed, starting in-memory server...');
                const mongoServer = await MongoMemoryServer.create();
                uri = mongoServer.getUri();
            }
        }

        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
    }
};

module.exports = connectDB;
