import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, dateOfBirth, gender } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) {
    const existingPhone = await User.findOne({ phone, _id: { $ne: user._id } });
    if (existingPhone) throw new AppError('Phone number already in use', 400);
    user.phone = phone;
  }
  if (address !== undefined) user.address = address;
  if (dateOfBirth) user.dateOfBirth = dateOfBirth;
  if (gender) user.gender = gender;

  if (req.file) {
    user.avatar = `/uploads/${req.file.filename}`;
  }

  await user.save();
  successResponse(res, {
    message: 'Profile updated',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      address: user.address,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new AppError('Current password is incorrect', 400);

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  successResponse(res, { message: 'Password changed successfully' });
});