import { format } from 'date-fns';
import { STATUS_COLORS } from '../../utils/constants';
import { FiCalendar, FiClock, FiUser } from 'react-icons/fi';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const AppointmentList = ({
  appointments = [],
  loading = false,
  emptyMessage = 'No appointments found',
  showActions = false,
  onAction,
  actionLabel = 'View',
  compact = false,
}) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="card text-center py-12">
        <FiCalendar className="text-4xl mx-auto text-gray-400 mb-3" />
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {appointments.map((apt) => {
        const doctorName = apt.doctorId?.userId?.name || 'Doctor';
        const userName = apt.userId?.name || 'Patient';
        const displayName = doctorName;
        const specialization = apt.doctorId?.specialization || '';

        return (
          <div
            key={apt._id}
            className={`card hover:shadow-md transition-shadow ${compact ? 'p-4' : ''}`}
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {displayName ? getInitials(displayName) : <FiUser />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                    {displayName}
                  </h4>
                  {specialization && (
                    <p className="text-sm text-primary-600">{specialization}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <FiCalendar className="text-xs" />
                      {format(new Date(apt.date), 'MMM dd, yyyy')}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiClock className="text-xs" />
                      {apt.startTime} - {apt.endTime}
                    </span>
                  </div>
                  {apt.reason && !compact && (
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      Reason: {apt.reason}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[apt.status]}`}>
                  {apt.status}
                </span>
                <div className="font-bold text-primary-600">
                  ${apt.consultationFee}
                </div>
                {showActions && (
                  <button
                    onClick={() => onAction?.(apt)}
                    className="text-xs text-primary-600 hover:underline"
                  >
                    {actionLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AppointmentList;