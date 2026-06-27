import { format, formatDistanceToNow, isBefore, addHours, parse } from 'date-fns';

/**
 * Format a date string to a readable format
 */
export const formatDate = (date, formatStr = 'PPP') => {
  if (!date) return 'N/A';
  try {
    return format(new Date(date), formatStr);
  } catch {
    return 'Invalid date';
  }
};

/**
 * Format date with time
 */
export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  try {
    return format(new Date(date), 'PPP p');
  } catch {
    return 'Invalid date';
  }
};

/**
 * Get relative time (e.g., "2 hours ago")
 */
export const getRelativeTime = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  } catch {
    return '';
  }
};

/**
 * Calculate total fee with commission
 */
export const calculateTotalFee = (doctorFee, commissionPercentage = 10) => {
  const fee = parseFloat(doctorFee) || 0;
  const commission = (fee * commissionPercentage) / 100;
  const total = fee + commission;
  return {
    doctorFee: fee,
    commission: commission.toFixed(2),
    total: total.toFixed(2),
    doctorEarning: (fee - commission).toFixed(2),
  };
};

/**
 * Check if appointment can be cancelled/rescheduled (more than 24h away)
 */
export const canCancelAppointment = (appointmentDate, startTime, hoursThreshold = 24) => {
  try {
    const aptDateTime = new Date(`${new Date(appointmentDate).toISOString().split('T')[0]}T${startTime}:00`);
    const now = new Date();
    const hoursUntil = (aptDateTime - now) / (1000 * 60 * 60);
    return hoursUntil >= hoursThreshold;
  } catch {
    return false;
  }
};

export const canRescheduleAppointment = canCancelAppointment;

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Format currency
 */
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount || 0);
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Get avatar URL with fallback
 */
export const getAvatarUrl = (avatar, fallback = '') => {
  if (!avatar) return fallback || 'https://via.placeholder.com/150?text=User';
  if (avatar.startsWith('http')) return avatar;
  return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${avatar}`;
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Validate phone number (basic)
 */
export const isValidPhone = (phone) => {
  if (!phone) return true;
  const re = /^[\d\s\-\+\(\)]{10,}$/;
  return re.test(phone);
};

/**
 * Get file size in readable format
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Generate time slots between start and end time
 */
export const generateTimeSlots = (startTime, endTime, intervalMinutes = 30) => {
  const slots = [];
  const start = parse(startTime, 'HH:mm', new Date());
  const end = parse(endTime, 'HH:mm', new Date());

  let current = start;
  while (isBefore(current, end)) {
    const slotEnd = addHours(current, 0);
    slotEnd.setMinutes(slotEnd.getMinutes() + intervalMinutes);
    slots.push({
      startTime: format(current, 'HH:mm'),
      endTime: format(slotEnd, 'HH:mm'),
    });
    current = slotEnd;
  }
  return slots;
};

/**
 * Capitalize first letter
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Group appointments by date
 */
export const groupAppointmentsByDate = (appointments) => {
  return appointments.reduce((groups, apt) => {
    const date = formatDate(apt.date, 'yyyy-MM-dd');
    if (!groups[date]) groups[date] = [];
    groups[date].push(apt);
    return groups;
  }, {});
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/**
 * Download file from URL
 */
export const downloadFile = (url, filename) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Debounce function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};