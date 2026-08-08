import mongoose from 'mongoose';

export async function connectDB() {
  try {
    const mongoURI = process.env.MONGO_URI;
    if (!mongoURI) {
      console.warn('MONGO_URI is not defined in environment variables.');
      return;
    }
    
    if (mongoURI.includes('<db_password>')) {
      console.error('MONGO_URI contains placeholder <db_password>. Please update it in the .env file with your actual database password.');
      // Don't try to connect with placeholder password
      return;
    }

    // Disable buffering to fail fast if database is disconnected
    mongoose.set('bufferCommands', false);

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
}
