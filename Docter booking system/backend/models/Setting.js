import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    adminCommissionPercentage: { type: Number, default: 10, min: 0, max: 100 },
    appName: { type: String, default: 'Doctor Appointment System' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
    primaryColor: { type: String, default: '#3b82f6' },
    contactEmail: { type: String, default: 'support@doctorapp.com' },
    contactPhone: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Setting', settingSchema);