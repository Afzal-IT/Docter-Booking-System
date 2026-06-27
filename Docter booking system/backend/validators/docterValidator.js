import { body } from 'express-validator';

export const updateDoctorProfileValidator = [
  body('specialization')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Specialization cannot be empty'),
  body('qualification')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Qualification cannot be empty'),
  body('experience')
    .optional()
    .isInt({ min: 0, max: 60 })
    .withMessage('Experience must be between 0 and 60 years'),
  body('consultationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a positive number'),
  body('bio')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Bio cannot exceed 1000 characters'),
];

export const updateAvailabilityValidator = [
  body('availableDays')
    .optional()
    .isArray()
    .withMessage('Available days must be an array'),
  body('availableDays.*.day')
    .optional()
    .isIn([
      'monday', 'tuesday', 'wednesday', 'thursday',
      'friday', 'saturday', 'sunday',
    ])
    .withMessage('Invalid day name'),
  body('availableDays.*.slots')
    .optional()
    .isArray()
    .withMessage('Slots must be an array'),
  body('availableDays.*.slots.*.startTime')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid start time format (HH:MM)'),
  body('availableDays.*.slots.*.endTime')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid end time format (HH:MM)'),
  body('blockedDates')
    .optional()
    .isArray()
    .withMessage('Blocked dates must be an array'),
  body('blockedDates.*')
    .optional()
    .isISO8601()
    .withMessage('Blocked date must be a valid date'),
];