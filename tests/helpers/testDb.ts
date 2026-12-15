import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { Product } from '../../src/models/Product';

let mongoServer: MongoMemoryServer | undefined;

/**
 * Starts an in-memory MongoDB instance, connects Mongoose, and syncs model indexes.
 */
export async function connectTestDb(): Promise<void> {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Product.syncIndexes();
}

/**
 * Clears all documents across every registered Mongoose collection.
 */
export async function clearTestDb(): Promise<void> {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

/**
 * Disconnects Mongoose and stops the in-memory MongoDB server.
 */
export async function disconnectTestDb(): Promise<void> {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}

/**
 * Registers Vitest lifecycle hooks for isolated in-memory MongoDB integration tests.
 */
export function setupTestDb(): void {
  beforeAll(async () => {
    await connectTestDb();
  }, 60_000);

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });
}
