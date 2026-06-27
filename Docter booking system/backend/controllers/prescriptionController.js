import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const addPrescription = asyncHandler(async (req, res) => {
  const { appointmentId, medicines, diagnosis, advice, followUpDate } = req.body;

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor || doctor._id.toString() !== appointment.doctorId.toString()) {
    throw new AppError('Not authorized', 403);
  }

  if (!['completed', 'scheduled', 'confirmed'].includes(appointment.status)) {
    throw new AppError('Cannot add prescription', 400);
  }

  const existing = await Prescription.findOne({ appointmentId });
  if (existing) throw new AppError('Prescription already exists for this appointment', 400);

  const attachments = [];
  if (req.files) {
    req.files.forEach((file) => {
      attachments.push({ url: `/uploads/${file.filename}`, publicId: file.filename });
    });
  }

  const prescription = await Prescription.create({
    appointmentId,
    doctorId: doctor._id,
    userId: appointment.userId,
    medicines,
    diagnosis,
    advice,
    followUpDate,
    attachments,
  });

  await Notification.create({
    userId: appointment.userId,
    title: 'Prescription Added',
    message: 'Your doctor has added a prescription for your appointment.',
    type: 'completion',
    referenceId: prescription._id,
    referenceModel: 'Appointment',
  });

  successResponse(res, {
    message: 'Prescription added',
    data: prescription,
    statusCode: 201,
  });
});

export const getUserPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name avatar' },
    })
    .populate('appointmentId', 'date startTime');

  successResponse(res, { data: prescriptions });
});

export const getDoctorPrescriptions = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  const prescriptions = await Prescription.find({ doctorId: doctor._id })
    .sort({ createdAt: -1 })
    .populate('userId', 'name email')
    .populate('appointmentId', 'date startTime');

  successResponse(res, { data: prescriptions });
});