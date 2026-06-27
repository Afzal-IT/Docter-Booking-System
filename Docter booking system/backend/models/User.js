import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 6 },
    phone: { type: String, trim: true },
    avatar: { type: String, default: '' },
    role: {
      type: String,
      enum: ['user', 'doctor', 'admin'],
      default: 'user',
    },
    isApproved: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    address: { type: String, default: '' },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ phone: 1 }, { unique: true, sparse: true });

export default mongoose.model('User', userSchema);