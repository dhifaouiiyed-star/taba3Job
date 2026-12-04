import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);
// Strip query selectors ($gt, $ne, ...) coming from user input inside filters.
mongoose.set('sanitizeFilter', true);

export async function connectDB() {
  mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));
  mongoose.connection.on('reconnected', () => console.info('[db] reconnected'));
  mongoose.connection.on('error', (err) => console.error('[db] error:', err.message));

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10_000,
    autoIndex: true,
  });
  console.info(`[db] connected to ${mongoose.connection.name}`);
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
