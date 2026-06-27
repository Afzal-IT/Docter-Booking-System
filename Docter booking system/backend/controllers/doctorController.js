import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { ACTIVE_APPOINTMENT_STATUSES } from '../utils/appointmentHelpers.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/ApiResponse.js';

export const getApprovedDoctors = asyncHandler(async (req, res) => {
  const { specialization, search, sort, page = 1, limit = 10 } = req.query;

  const query = { status: 'approved' };
  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };

  const skip = (page - 1) * limit;

  let doctorsQuery = Doctor.find(query)
    .populate('userId', 'name email phone')
    .skip(skip)
    .limit(parseInt(limit));

  if (sort === 'rating') doctorsQuery = doctorsQuery.sort({ averageRating: -1 });
  else if (sort === 'fee_low') doctorsQuery = doctorsQuery.sort({ consultationFee: 1 });
  else if (sort === 'fee_high') doctorsQuery = doctorsQuery.sort({ consultationFee: -1 });
  else if (sort === 'experience') doctorsQuery = doctorsQuery.sort({ experience: -1 });
  else doctorsQuery = doctorsQuery.sort({ createdAt: -1 });

  const doctors = await doctorsQuery;

  // Filter by search term on user name
  let filtered = doctors;
  if (search) {
    filtered = doctors.filter((d) =>
      d.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase())
    );
  }

  const total = await Doctor.countDocuments(query);

  successResponse(res, {
    data: {
      doctors: filtered,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('userId', 'name email phone');

  if (!doctor) throw new AppError('Doctor not found', 404);
  if (doctor.status !== 'approved') throw new AppError('Doctor not available', 404);

  successResponse(res, { data: doctor });
});

export const getDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', 'name email phone');
  if (!doctor) throw new AppError('Doctor profile not found', 404);
  successResponse(res, { data: doctor });
});

export const updateDoctorProfile = asyncHandler(async (req, res) => {
  const { specialization, qualification, experience, bio, consultationFee } = req.body;

  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  if (specialization) doctor.specialization = specialization;
  if (qualification) doctor.qualification = qualification;
  if (experience !== undefined) doctor.experience = experience;
  if (bio !== undefined) doctor.bio = bio;
  if (consultationFee !== undefined) doctor.consultationFee = consultationFee;

  if (req.file) {
    doctor.certificates = [
      ...(doctor.certificates || []),
      { url: `/uploads/${req.file.filename}` },
    ];
  }

  await doctor.save();
  await User.findByIdAndUpdate(req.user._id, {
    name: req.body.name,
    phone: req.body.phone,
  });

  successResponse(res, { message: 'Profile updated', data: doctor });
});

export const updateAvailability = asyncHandler(async (req, res) => {
  const { availableDays, blockedDates } = req.body;
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  // #region agent log
  fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'doctorController.js:updateAvailability:entry',message:'updateAvailability called',data:{doctorId:doctor._id?.toString(),availableDaysCount:availableDays?.length??null,blockedDatesCount:blockedDates?.length??null,availableDays},timestamp:Date.now(),hypothesisId:'A,B,E'})}).catch(()=>{});
  // #endregion

  if (availableDays) doctor.availableDays = availableDays;
  if (blockedDates) doctor.blockedDates = blockedDates;

  await doctor.save();

  // #region agent log
  fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'doctorController.js:updateAvailability:saved',message:'availability saved to DB',data:{doctorId:doctor._id?.toString(),savedDaysCount:doctor.availableDays?.length??0,savedDays:doctor.availableDays},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
  // #endregion

  successResponse(res, { message: 'Availability updated', data: doctor.availableDays });
});

export const getAvailableSlots = asyncHandler(async (req, res) => {
  const { doctorId, date } = req.params;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) throw new AppError('Doctor not found', 404);

  const appointmentDate = new Date(date);
  const dayName = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  const daySchedule = doctor.availableDays.find((d) => d.day === dayName);

  // #region agent log
  fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'doctorController.js:getAvailableSlots',message:'slot lookup',data:{doctorId,dateParam:date,parsedDate:appointmentDate.toISOString(),dayName,availableDaysCount:doctor.availableDays?.length??0,configuredDays:doctor.availableDays?.map((d)=>d.day),dayScheduleFound:!!daySchedule,slotCount:daySchedule?.slots?.length??0},timestamp:Date.now(),hypothesisId:'C,E'})}).catch(()=>{});
  // #endregion

  if (!daySchedule) {
    return successResponse(res, { data: { slots: [], message: 'Doctor not available on this day' } });
  }

  // Check if blocked
  const isBlocked = doctor.blockedDates.some(
    (d) => new Date(d).toDateString() === appointmentDate.toDateString()
  );
  if (isBlocked) {
    return successResponse(res, { data: { slots: [], message: 'Date is blocked' } });
  }

  // Get booked slots
  const bookedAppointments = await Appointment.find({
    doctorId,
    date: appointmentDate,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
  });

  const bookedSlots = bookedAppointments.map((a) => a.startTime);

  const availableSlots = daySchedule.slots.filter((slot) => !bookedSlots.includes(slot.startTime));

  successResponse(res, { data: { slots: availableSlots, day: dayName } });
});

export const getDoctorEarnings = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  const appointments = await Appointment.find({
    doctorId: doctor._id,
    status: 'completed',
  });

  const totalEarnings = appointments.reduce((sum, apt) => sum + apt.doctorEarning, 0);
  const totalAppointments = appointments.length;

  // Monthly earnings
  const monthlyEarnings = {};
  appointments.forEach((apt) => {
    const month = apt.completedAt?.toLocaleString('default', { month: 'short', year: 'numeric' }) || 'N/A';
    monthlyEarnings[month] = (monthlyEarnings[month] || 0) + apt.doctorEarning;
  });

  successResponse(res, {
    data: {
      totalEarnings,
      totalAppointments,
      monthlyEarnings,
      averageRating: doctor.averageRating,
      totalRatings: doctor.totalRatings,
    },
  });
});

export const getSpecializations = asyncHandler(async (req, res) => {
  const specializations = await Doctor.distinct('specialization', { status: 'approved' });
  successResponse(res, { data: specializations });
});