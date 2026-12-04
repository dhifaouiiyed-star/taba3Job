import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);
// Strip query selectors ($gt, $ne, ...) coming from user input inside filters.
mongoose.set('sanitizeFilter', true);

export async function connectDB() {
  mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));
  mongoose.connection.on('reconnected', () => console.info('[db] reconnected'));
  mongoose.connection.on('error', (err) => console.error('[db] error:', err.message));

  try {
    await mongoose.connect(env.mongoUri, {
      // The database is chosen here, so a bare server URL (e.g. Railway's MONGO_URL) works as is.
      dbName: env.mongoDbName,
      serverSelectionTimeoutMS: 10_000,
      autoIndex: true,
    });
  } catch (err) {
    console.error(`[db] could not connect using MONGO_URI=${redact(env.mongoUri)}`);
    throw err;
  }
  console.info(`[db] connected to ${mongoose.connection.name}`);
}

/** Shows the shape of the connection string without leaking the password. */
function redact(uri) {
  return JSON.stringify(String(uri).replace(/(\/\/[^:/@]*:)[^@]*@/, '$1****@'));
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
