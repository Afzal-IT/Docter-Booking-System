import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken, setTokenCookie } from '../utils/generateToken.js';
import { successResponse } from '../utils/ApiResponse.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError('Email already registered', 400);

  if (phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) throw new AppError('Phone number already registered', 400);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: 'user',
    isApproved: true,
  });

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  successResponse(res, {
    message: 'User registered successfully',
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
      token,
    },
    statusCode: 201,
  });
});

export const registerDoctor = asyncHandler(async (req, res) => {
  const { name, email, password, phone, specialization, qualification, experience, bio, consultationFee } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError('Email already registered', 400);

  if (phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) throw new AppError('Phone number already registered', 400);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: 'doctor',
    isApproved: false,
  });

  const certificates = [];
  if (req.files) {
    req.files.forEach((file) => {
      certificates.push({
        url: `/uploads/${file.filename}`,
        publicId: file.filename,
      });
    });
  }

  const doctor = await Doctor.create({
    userId: user._id,
    specialization,
    qualification,
    experience,
    bio,
    consultationFee,
    certificates,
    status: 'pending',
  });

  successResponse(res, {
    message: 'Doctor registered. Awaiting admin approval.',
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
      doctor,
    },
    statusCode: 201,
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new AppError('Invalid credentials', 401);

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new AppError('Invalid credentials', 401);

  if (user.isBlocked) throw new AppError('Account blocked. Contact admin.', 403);

  if (user.role === 'doctor' && !user.isApproved) {
    throw new AppError('Doctor account pending approval', 403);
  }

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  successResponse(res, {
    message: 'Login successful',
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isApproved: user.isApproved,
      },
      token,
    },
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  successResponse(res, { message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  let doctorProfile = null;
  if (req.user.role === 'doctor') {
    doctorProfile = await Doctor.findOne({ userId: req.user._id });
  }
  successResponse(res, {
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        address: user.address,
        isApproved: user.isApproved,
      },
      doctorProfile,
    },
  });
});