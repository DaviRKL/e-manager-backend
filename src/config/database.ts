import mongoose from 'mongoose';
import { env } from './env';

/**
 * Connects Mongoose to MongoDB Atlas using the configured connection URI.
 */
export async function connectDatabase(uri: string = env.MONGODB_URI): Promise<typeof mongoose> {
  if (uri.trim().length === 0) {
    throw new Error('Cannot connect to MongoDB: MONGODB_URI is empty.');
  }

  try {
    const connection = await mongoose.connect(uri);
    console.info(`MongoDB connected: ${connection.connection.host}`);
    return connection;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`MongoDB connection error: ${message}`);
    throw error;
  }
}

/**
 * Gracefully closes the active Mongoose connection.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
