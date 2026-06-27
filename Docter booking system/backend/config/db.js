import mongoose from 'mongoose';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

const syncAppointmentIndexes = async () => {
  try {
    const collection = mongoose.connection.collection('appointments');
    const indexes = await collection.indexes();
    const oldIndex = indexes.find(
      (idx) =>
        idx.key?.doctorId === 1 &&
        idx.key?.date === 1 &&
        idx.key?.startTime === 1 &&
        idx.unique &&
        !idx.partialFilterExpression
    );
    if (oldIndex) {
      await collection.dropIndex(oldIndex.name);
      console.log('🔧 Dropped legacy appointment unique index');
    }
  } catch (error) {
    if (error.codeName !== 'IndexNotFound') {
      console.warn('Index sync warning:', error.message);
    }
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    await syncAppointmentIndexes();
    await seedAdmin();
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', salt);
      await User.create({
        name: 'System Admin',
        email: process.env.ADMIN_EMAIL || 'admin@doctorapp.com',
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
      });
      console.log('👑 Admin user seeded');
    }
  } catch (error) {
    console.error('Admin seed error:', error.message);
  }
};

export default connectDB;
