import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Setting from '../models/Setting.js';
import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';
import {
  ACTIVE_APPOINTMENT_STATUSES,
  normalizeAppointmentDate,
  canModifyAppointment,
  getAppointmentDateTime,
} from '../utils/appointmentHelpers.js';

const validateDoctorSlot = (doctor, appointmentDate, startTime) => {
  const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const daySchedule = doctor.availableDays.find((d) => d.day === dayName);
  if (!daySchedule) throw new AppError('Doctor not available on this day', 400);

  const isBlocked = doctor.blockedDates?.some(
    (d) => new Date(d).toDateString() === appointmentDate.toDateString()
  );
  if (isBlocked) throw new AppError('Doctor is not available on this date', 400);

  const slot = daySchedule.slots.find((s) => s.startTime === startTime);
  if (!slot) throw new AppError('Invalid time slot', 400);

  return slot;
};

const checkSlotAvailability = async (doctorId, date, startTime, excludeId = null) => {
  const query = {
    doctorId,
    date,
    startTime,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
  };
  if (excludeId) query._id = { $ne: excludeId };

  const existing = await Appointment.findOne(query);
  if (existing) throw new AppError('This slot is already booked', 400);
};

const checkUserConflict = async (userId, date, startTime, excludeId = null) => {
  const query = {
    userId,
    date,
    startTime,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
  };
  if (excludeId) query._id = { $ne: excludeId };

  const conflict = await Appointment.findOne(query);
  if (conflict) throw new AppError('You already have an appointment at this time', 400);
};

const findNextAvailableSlot = async (doctor, afterDate) => {
  const maxDays = 30;
  let searchDate = new Date(afterDate);
  searchDate.setHours(0, 0, 0, 0);

  for (let i = 0; i < maxDays; i++) {
    const dayName = searchDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const daySchedule = doctor.availableDays.find((d) => d.day === dayName);

    const isBlocked = doctor.blockedDates?.some(
      (d) => new Date(d).toDateString() === searchDate.toDateString()
    );

    if (daySchedule && !isBlocked) {
      const booked = await Appointment.find({
        doctorId: doctor._id,
        date: searchDate,
        status: { $in: ACTIVE_APPOINTMENT_STATUSES },
      });
      const bookedTimes = booked.map((a) => a.startTime);

      for (const slot of daySchedule.slots) {
        const slotDateTime = new Date(
          `${searchDate.toISOString().split('T')[0]}T${slot.startTime}:00`
        );
        if (slotDateTime <= afterDate) continue;
        if (!bookedTimes.includes(slot.startTime)) {
          return { date: new Date(searchDate), startTime: slot.startTime, endTime: slot.endTime };
        }
      }
    }

    searchDate.setDate(searchDate.getDate() + 1);
  }

  return null;
};

export const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, startTime, endTime, reason } = req.body;
  const userId = req.user._id;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new AppError('Doctor not found', 404);
  if (doctor.status !== 'approved') throw new AppError('Doctor not available', 400);

  const appointmentDate = normalizeAppointmentDate(date);
  const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  // #region agent log
  fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'appointmentController.js:bookAppointment:preValidate',message:'booking attempt',data:{doctorId,dateInput:date,appointmentDate:appointmentDate.toISOString(),dayName,startTime,endTime,availableDaysCount:doctor.availableDays?.length??0,configuredDays:doctor.availableDays?.map((d)=>d.day)},timestamp:Date.now(),hypothesisId:'C,D,E'})}).catch(()=>{});
  // #endregion

  validateDoctorSlot(doctor, appointmentDate, startTime);
  await checkSlotAvailability(doctorId, appointmentDate, startTime);
  await checkUserConflict(userId, appointmentDate, startTime);

  const settings = await Setting.findOne();
  const commissionPercentage = settings?.adminCommissionPercentage || 10;
  const consultationFee = doctor.consultationFee;
  const adminCommission = (consultationFee * commissionPercentage) / 100;
  const doctorEarning = consultationFee - adminCommission;
  const totalFee = consultationFee + adminCommission;

  const appointment = await Appointment.create({
    userId,
    doctorId,
    date: appointmentDate,
    startTime,
    endTime,
    consultationFee,
    adminCommission,
    doctorEarning,
    totalFee,
    reason,
    status: 'confirmed',
    paymentStatus: 'pending',
  });

  doctor.totalAppointments += 1;
  await doctor.save();

  await Notification.create({
    userId: doctor.userId,
    title: 'New Appointment',
    message: `New appointment booked for ${appointmentDate.toLocaleDateString()} at ${startTime}`,
    type: 'booking',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  await Notification.create({
    userId,
    title: 'Booking Confirmed',
    message: `Your appointment is confirmed for ${appointmentDate.toLocaleDateString()} at ${startTime}`,
    type: 'booking',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('userId', 'name email')
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } });

  successResponse(res, {
    message: 'Appointment booked successfully',
    data: populated,
    statusCode: 201,
  });
});

export const getUserAppointments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { userId: req.user._id };
  if (status) query.status = status;

  const appointments = await Appointment.find(query)
    .sort({ date: -1, startTime: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate({
      path: 'doctorId',
      populate: { path: 'userId', select: 'name avatar' },
    });

  const total = await Appointment.countDocuments(query);

  successResponse(res, {
    data: {
      appointments,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

export const getDoctorAppointments = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  const { status, page = 1, limit = 10 } = req.query;
  const query = { doctorId: doctor._id };
  if (status) query.status = status;

  const appointments = await Appointment.find(query)
    .sort({ date: -1, startTime: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate('userId', 'name email phone avatar');

  const total = await Appointment.countDocuments(query);

  successResponse(res, {
    data: {
      appointments,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate({
    path: 'doctorId',
    populate: { path: 'userId', select: '_id' },
  });
  if (!appointment) throw new AppError('Appointment not found', 404);

  const isOwner = appointment.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isDoctor =
    req.user.role === 'doctor' &&
    appointment.doctorId?.userId?._id?.toString() === req.user._id.toString();

  if (!isOwner && !isAdmin && !isDoctor) {
    throw new AppError('Not authorized', 403);
  }

  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Cannot cancel this appointment', 400);
  }

  if (!canModifyAppointment(appointment, req.user.role)) {
    throw new AppError('Cannot cancel within 24 hours of appointment', 400);
  }

  appointment.status = 'cancelled';
  appointment.cancelledAt = new Date();
  await appointment.save();

  await Notification.create({
    userId: appointment.userId,
    title: 'Appointment Cancelled',
    message: `Your appointment on ${appointment.date.toLocaleDateString()} has been cancelled`,
    type: 'cancellation',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  if (appointment.doctorId?.userId?._id) {
    await Notification.create({
      userId: appointment.doctorId.userId._id,
      title: 'Appointment Cancelled',
      message: `An appointment on ${appointment.date.toLocaleDateString()} at ${appointment.startTime} was cancelled`,
      type: 'cancellation',
      referenceId: appointment._id,
      referenceModel: 'Appointment',
    });
  }

  successResponse(res, { message: 'Appointment cancelled', data: appointment });
});

export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { newDate, newStartTime, newEndTime } = req.body;
  const appointment = await Appointment.findById(req.params.id).populate({
    path: 'doctorId',
    populate: { path: 'userId', select: '_id' },
  });
  if (!appointment) throw new AppError('Appointment not found', 404);

  const isOwner = appointment.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const isDoctor =
    req.user.role === 'doctor' &&
    appointment.doctorId?.userId?._id?.toString() === req.user._id.toString();

  if (!isOwner && !isAdmin && !isDoctor) {
    throw new AppError('Not authorized', 403);
  }

  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Cannot reschedule this appointment', 400);
  }

  if (!canModifyAppointment(appointment, req.user.role)) {
    throw new AppError('Cannot reschedule within 24 hours of appointment', 400);
  }

  const doctor = await Doctor.findById(appointment.doctorId._id || appointment.doctorId);
  if (!doctor) throw new AppError('Doctor not found', 404);

  const newAppointmentDate = normalizeAppointmentDate(newDate);
  const slot = validateDoctorSlot(doctor, newAppointmentDate, newStartTime);
  const resolvedEndTime = newEndTime || slot.endTime;

  await checkSlotAvailability(doctor._id, newAppointmentDate, newStartTime, appointment._id);
  await checkUserConflict(appointment.userId, newAppointmentDate, newStartTime, appointment._id);

  const previousDate = appointment.date;
  const previousStartTime = appointment.startTime;

  appointment.date = newAppointmentDate;
  appointment.startTime = newStartTime;
  appointment.endTime = resolvedEndTime;
  appointment.status = 'confirmed';
  appointment.notifications = { oneDayBefore: false, oneHourBefore: false, fifteenMinBefore: false };
  await appointment.save();

  await Notification.create({
    userId: appointment.userId,
    title: 'Appointment Rescheduled',
    message: `Your appointment moved from ${previousDate.toLocaleDateString()} ${previousStartTime} to ${newAppointmentDate.toLocaleDateString()} ${newStartTime}`,
    type: 'info',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  await Notification.create({
    userId: doctor.userId,
    title: 'Appointment Rescheduled',
    message: `An appointment was rescheduled to ${newAppointmentDate.toLocaleDateString()} at ${newStartTime}`,
    type: 'info',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  successResponse(res, { message: 'Appointment rescheduled', data: appointment });
});

export const markPatientUnavailable = asyncHandler(async (req, res) => {
  const { moveToNextSlot } = req.body;
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Cannot update this appointment', 400);
  }

  if (moveToNextSlot) {
    const currentDateTime = getAppointmentDateTime(appointment);
    const nextSlot = await findNextAvailableSlot(doctor, currentDateTime);

    if (!nextSlot) {
      throw new AppError('No available slot found in the next 30 days', 400);
    }

    await checkUserConflict(appointment.userId, nextSlot.date, nextSlot.startTime, appointment._id);

    const previousDate = appointment.date;
    const previousStartTime = appointment.startTime;

    appointment.date = nextSlot.date;
    appointment.startTime = nextSlot.startTime;
    appointment.endTime = nextSlot.endTime;
    appointment.status = 'confirmed';
    appointment.notifications = { oneDayBefore: false, oneHourBefore: false, fifteenMinBefore: false };
    await appointment.save();

    await Notification.create({
      userId: appointment.userId,
      title: 'Appointment Rescheduled',
      message: `Your appointment was moved from ${previousDate.toLocaleDateString()} ${previousStartTime} to ${nextSlot.date.toLocaleDateString()} ${nextSlot.startTime} because the doctor was unavailable`,
      type: 'info',
      referenceId: appointment._id,
      referenceModel: 'Appointment',
    });

    return successResponse(res, {
      message: 'Appointment moved to next available slot',
      data: appointment,
    });
  }

  appointment.status = 'doctor-unavailable';
  await appointment.save();

  await Notification.create({
    userId: appointment.userId,
    title: 'Doctor Unavailable',
    message: `Your appointment on ${appointment.date.toLocaleDateString()} at ${appointment.startTime} was marked as doctor unavailable`,
    type: 'info',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  successResponse(res, { message: 'Appointment marked as doctor unavailable', data: appointment });
});

export const completeAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  const doctor = await Doctor.findById(appointment.doctorId);
  if (!doctor || doctor.userId.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized', 403);
  }

  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Appointment cannot be completed', 400);
  }

  appointment.status = 'completed';
  appointment.completedAt = new Date();
  appointment.paymentStatus = 'completed';
  await appointment.save();

  doctor.totalEarnings += appointment.doctorEarning;
  await doctor.save();

  await Notification.create({
    userId: appointment.userId,
    title: 'Appointment Completed',
    message: 'Your appointment has been completed. Check your prescription.',
    type: 'completion',
    referenceId: appointment._id,
    referenceModel: 'Appointment',
  });

  successResponse(res, { message: 'Appointment completed', data: appointment });
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError('Appointment not found', 404);

  if (appointment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized', 403);
  }

  if (!['pending', 'completed'].includes(paymentStatus)) {
    throw new AppError('Invalid payment status', 400);
  }

  appointment.paymentStatus = paymentStatus;
  await appointment.save();

  successResponse(res, { message: 'Payment status updated', data: appointment });
});
