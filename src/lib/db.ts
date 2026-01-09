import mongoose from 'mongoose';
import { env } from './env';

type ConnectionStatus = {
  isConnected: boolean;
};

const connection: ConnectionStatus = {
  isConnected: false,
};

export async function connectDB(): Promise<typeof mongoose> {
  if (connection.isConnected) {
    return mongoose;
  }

  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  try {
    const db = await mongoose.connect(env.MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    connection.isConnected = db.connection.readyState === 1;

    console.log('✅ MongoDB connected successfully');

    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
      connection.isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
      connection.isConnected = false;
    });

    return db;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    connection.isConnected = false;
    throw error;
  }
}

export function getConnectionStatus(): boolean {
  return connection.isConnected;
}
