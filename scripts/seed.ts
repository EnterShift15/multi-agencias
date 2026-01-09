import mongoose from 'mongoose';
import { z } from 'zod';
import { hashPassword } from '../src/lib/auth/password';
import 'dotenv/config';
import User, { Role } from '../src/models/User';

const seedEnvSchema = z.object({
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  SEED_SUPERADMIN_EMAIL: z.string().email('Invalid email format'),
  SEED_SUPERADMIN_PASSWORD: z.string().min(8, 'Password must be at least 8 characters'),
});

async function seed() {
  try {
    console.log('🌱 Starting seed process...\n');

    const env = seedEnvSchema.parse({
      MONGODB_URI: process.env.MONGODB_URI,
      SEED_SUPERADMIN_EMAIL: process.env.SEED_SUPERADMIN_EMAIL,
      SEED_SUPERADMIN_PASSWORD: process.env.SEED_SUPERADMIN_PASSWORD,
    });

    console.log('✅ Environment variables validated');

    await mongoose.connect(env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const existingAdmin = await User.findOne({
      email: env.SEED_SUPERADMIN_EMAIL.toLowerCase(),
    });

    if (existingAdmin) {
      console.log(`⚠️  Super Admin already exists: ${env.SEED_SUPERADMIN_EMAIL}`);
      console.log('   Skipping creation.\n');
    } else {
      const hashedPassword = await hashPassword(env.SEED_SUPERADMIN_PASSWORD);

      const superAdmin = await User.create({
        email: env.SEED_SUPERADMIN_EMAIL.toLowerCase(),
        password: hashedPassword,
        name: 'Super Admin',
        role: Role.SUPER_ADMIN,
      });

      console.log('✅ Super Admin created successfully!');
      console.log(`   Email: ${superAdmin.email}`);
      console.log(`   Role: ${superAdmin.role}`);
      console.log(`   ID: ${superAdmin._id}\n`);
    }

    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}\n`);

    console.log('✅ Seed process completed successfully!');
    console.log('\nYou can now login with:');
    console.log(`   Email: ${env.SEED_SUPERADMIN_EMAIL}`);
    console.log(`   Password: [your seed password]\n`);
  } catch (error) {
    console.error('❌ Seed process failed:\n');

    if (error instanceof z.ZodError) {
      console.error('Environment validation errors:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
    } else if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

seed();
