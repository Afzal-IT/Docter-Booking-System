import { body } from 'express-validator';

export const bookAppointmentValidator = [
  body('doctorId').isMongoId().withMessage('Valid doctor ID required'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('startTime').notEmpty().withMessage('Start time required'),
  body('endTime').notEmpty().withMessage('End time required'),
];

export const addPrescriptionValidator = [
  body('appointmentId').isMongoId().withMessage('Valid appointment ID required'),
  body('diagnosis').trim().notEmpty().withMessage('Diagnosis required'),
  body('medicines').isArray({ min: 1 }).withMessage('At least one medicine required'),
  body('medicines.*.name').notEmpty().withMessage('Medicine name required'),
  body('medicines.*.dosage').notEmpty().withMessage('Dosage required'),
];