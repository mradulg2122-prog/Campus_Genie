// ============================================================
// scripts/delete-user.mjs
// One-time script to delete a user by email from MongoDB.
// Usage: node scripts/delete-user.mjs
// ============================================================
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load .env from backend root
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const EMAIL_TO_DELETE = 'mradulg2122@gmail.com';

async function deleteUser() {
  if (!process.env.MONGO_URI) {
    console.error('❌  MONGO_URI is not set in .env');
    process.exit(1);
  }

  console.log('🔌  Connecting to MongoDB…');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅  Connected to:', mongoose.connection.host);

  const db = mongoose.connection.db;
  const users = db.collection('users');

  // Find user first
  const existing = await users.findOne({ email: EMAIL_TO_DELETE });

  if (!existing) {
    console.log(`ℹ️   No user found with email: ${EMAIL_TO_DELETE}`);
    console.log('ℹ️   The account may already be deleted or the email is different.');
    await mongoose.disconnect();
    process.exit(0);
  }

  console.log(`\n📋  Found user:`);
  console.log(`    _id   : ${existing._id}`);
  console.log(`    name  : ${existing.name}`);
  console.log(`    email : ${existing.email}`);
  console.log(`    role  : ${existing.role}`);
  console.log(`    created: ${existing.createdAt}`);

  // Delete the user
  const result = await users.deleteOne({ email: EMAIL_TO_DELETE });

  if (result.deletedCount === 1) {
    console.log(`\n✅  User "${EMAIL_TO_DELETE}" deleted successfully.`);
    console.log('🎉  You can now re-register with this email at http://localhost:5173/register');
  } else {
    console.log('⚠️   Delete operation returned 0 deletedCount. Please check manually.');
  }

  await mongoose.disconnect();
  console.log('🔌  Disconnected from MongoDB.');
}

deleteUser().catch((err) => {
  console.error('❌  Script failed:', err.message);
  process.exit(1);
});
