import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cropguard';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected → ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('Check that MongoDB is running (or update MONGODB_URI in server/.env)');
    process.exit(1);
  }
};

export default connectDB;
