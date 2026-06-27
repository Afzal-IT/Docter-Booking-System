export const APP_NAME = 'MedBook';
export const APP_TAGLINE = 'Your Health, Our Priority';

export const USER_ROLES = {
  USER: 'user',
  DOCTOR: 'doctor',
  ADMIN: 'admin',
};

export const APPOINTMENT_STATUS = {
  PENDING: 'pending',
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  RESCHEDULED: 'rescheduled',
  NO_SHOW: 'no-show',
  DOCTOR_UNAVAILABLE: 'doctor-unavailable',
};

export const STATUS_COLORS = {
  pending: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  rescheduled: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
  'no-show': 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  'doctor-unavailable': 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
};

export const DOCTOR_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const DOCTOR_STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

export const DAYS_OF_WEEK = [
  'monday', 'tuesday', 'wednesday', 'thursday',
  'friday', 'saturday', 'sunday',
];

export const NOTIFICATION_TYPES = {
  booking: { icon: '📅', label: 'Booking' },
  reminder: { icon: '⏰', label: 'Reminder' },
  completion: { icon: '✅', label: 'Completion' },
  approval: { icon: '🎉', label: 'Approval' },
  rejection: { icon: '❌', label: 'Rejection' },
  cancellation: { icon: '🚫', label: 'Cancellation' },
  info: { icon: 'ℹ️', label: 'Info' },
};

export const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'experience', label: 'Most Experienced' },
  { value: 'fee_low', label: 'Fee: Low to High' },
  { value: 'fee_high', label: 'Fee: High to Low' },
];

export const DEFAULT_AVATAR = 'https://via.placeholder.com/150?text=User';
export const DEFAULT_DOCTOR_AVATAR = 'https://via.placeholder.com/150?text=Doctor';

export const CANCELLATION_WINDOW_HOURS = 24;
export const MAX_CERTIFICATE_SIZE_MB = 5;
export const MAX_CERTIFICATE_COUNT = 5;