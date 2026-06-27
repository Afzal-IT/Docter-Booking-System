import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    consultationFee: { type: Number, required: true },
    adminCommission: { type: Number, required: true },
    doctorEarning: { type: Number, required: true },
    totalFee: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: [
        'pending',
        'scheduled',
        'confirmed',
        'completed',
        'cancelled',
        'rescheduled',
        'no-show',
        'doctor-unavailable',
      ],
      default: 'confirmed',
    },
    reason: { type: String, maxlength: 500 },
    notes: { type: String },
    cancelledAt: { type: Date },
    completedAt: { type: Date },
    notifications: {
      oneDayBefore: { type: Boolean, default: false },
      oneHourBefore: { type: Boolean, default: false },
      fifteenMinBefore: { type: Boolean, default: false },
    },
    rescheduledFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  },
  { timestamps: true }
);

// Prevent double booking for active appointments only
appointmentSchema.index(
  { doctorId: 1, date: 1, startTime: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['scheduled', 'confirmed', 'pending'] },
    },
  }
);
appointmentSchema.index({ userId: 1, date: -1 });
appointmentSchema.index({ status: 1 });

export default mongoose.model('Appointment', appointmentSchema);