import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Setting from '../models/Setting.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalDoctors = await Doctor.countDocuments();
  const approvedDoctors = await Doctor.countDocuments({ status: 'approved' });
  const pendingDoctors = await Doctor.countDocuments({ status: 'pending' });
  const totalAppointments = await Appointment.countDocuments();
  const scheduledAppointments = await Appointment.countDocuments({
    status: { $in: ['scheduled', 'confirmed', 'pending'] },
  });
  const completedAppointments = await Appointment.countDocuments({ status: 'completed' });

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const appointmentsToday = await Appointment.countDocuments({
    date: { $gte: todayStart, $lte: todayEnd },
    status: { $in: ['scheduled', 'confirmed', 'pending', 'completed'] },
  });

  const appointmentsThisWeek = await Appointment.countDocuments({
    date: { $gte: weekStart, $lte: weekEnd },
    status: { $in: ['scheduled', 'confirmed', 'pending', 'completed'] },
  });

  const revenue = await Appointment.aggregate([
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: null,
        total: { $sum: { $ifNull: ['$totalFee', '$consultationFee'] } },
        commission: { $sum: '$adminCommission' },
      },
    },
  ]);

  // Monthly appointments (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyAppointments = await Appointment.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  successResponse(res, {
    data: {
      totalUsers,
      totalDoctors,
      approvedDoctors,
      pendingDoctors,
      totalAppointments,
      scheduledAppointments,
      completedAppointments,
      appointmentsToday,
      appointmentsThisWeek,
      revenue: revenue[0] || { total: 0, commission: 0 },
      monthlyAppointments,
    },
  });
});

export const approveDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('userId');
  if (!doctor) throw new AppError('Doctor not found', 404);

  doctor.status = 'approved';
  await doctor.save();

  await User.findByIdAndUpdate(doctor.userId._id, { isApproved: true });

  await Notification.create({
    userId: doctor.userId._id,
    title: 'Account Approved',
    message: 'Congratulations! Your doctor account has been approved.',
    type: 'approval',
    referenceId: doctor._id,
    referenceModel: 'Doctor',
  });

  successResponse(res, { message: 'Doctor approved', data: doctor });
});

export const rejectDoctor = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const doctor = await Doctor.findById(req.params.id).populate('userId');
  if (!doctor) throw new AppError('Doctor not found', 404);

  doctor.status = 'rejected';
  doctor.rejectionReason = reason;
  await doctor.save();

  await Notification.create({
    userId: doctor.userId._id,
    title: 'Account Rejected',
    message: `Your doctor account was rejected. Reason: ${reason || 'Not specified'}`,
    type: 'rejection',
    referenceId: doctor._id,
    referenceModel: 'Doctor',
  });

  successResponse(res, { message: 'Doctor rejected', data: doctor });
});

export const getPendingDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ status: 'pending' }).populate('userId', 'name email phone avatar');
  successResponse(res, { data: doctors });
});

export const getAllDoctors = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};
  if (status) query.status = status;

  const doctors = await Doctor.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate('userId', 'name email phone avatar');

  const total = await Doctor.countDocuments(query);

  successResponse(res, {
    data: {
      doctors,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  const query = { role: 'user' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  successResponse(res, {
    data: {
      users,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

export const getAllAppointments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};
  if (status) query.status = status;

  const appointments = await Appointment.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate('userId', 'name email')
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });

  const total = await Appointment.countDocuments(query);

  successResponse(res, {
    data: {
      appointments,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

export const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Cannot block admin', 400);

  user.isBlocked = !user.isBlocked;
  await user.save();

  successResponse(res, {
    message: user.isBlocked ? 'User blocked' : 'User unblocked',
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Cannot delete admin', 400);
  if (user.role === 'doctor') throw new AppError('Use delete doctor endpoint for doctor accounts', 400);

  await Appointment.deleteMany({ userId: user._id });
  await Notification.deleteMany({ userId: user._id });
  await user.deleteOne();

  successResponse(res, { message: 'User deleted successfully' });
});

export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('userId');
  if (!doctor) throw new AppError('Doctor not found', 404);

  await Appointment.deleteMany({ doctorId: doctor._id });
  await Notification.deleteMany({ userId: doctor.userId._id });
  await User.findByIdAndDelete(doctor.userId._id);
  await doctor.deleteOne();

  successResponse(res, { message: 'Doctor deleted successfully' });
});

export const getSettings = asyncHandler(async (req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = await Setting.create({});
  successResponse(res, { data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const { adminCommissionPercentage, appName, primaryColor, contactEmail, contactPhone, address } = req.body;

  let settings = await Setting.findOne();
  if (!settings) settings = new Setting({});

  if (adminCommissionPercentage !== undefined) settings.adminCommissionPercentage = adminCommissionPercentage;
  if (appName) settings.appName = appName;
  if (primaryColor) settings.primaryColor = primaryColor;
  if (contactEmail) settings.contactEmail = contactEmail;
  if (contactPhone) settings.contactPhone = contactPhone;
  if (address) settings.address = address;

  if (req.file) {
    settings.logo = `/uploads/${req.file.filename}`;
  }

  await settings.save();
  successResponse(res, { message: 'Settings updated', data: settings });
});