const mongoose = require('mongoose');

const uri = 'mongodb://127.0.0.1:27017/geoattendance';  


const connectDB = async () => {
    try {
        await mongoose.connect(uri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected successfully!');
    } catch (err) {
        console.error('Error connecting to MongoDB:', err.message);
        process.exit(1);  
    }
};

module.exports = connectDB;  