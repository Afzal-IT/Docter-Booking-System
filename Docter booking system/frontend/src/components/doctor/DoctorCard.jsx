import { Link } from 'react-router-dom';
import { FiStar, FiClock, FiDollarSign, FiUser } from 'react-icons/fi';
import { calculateTotalFee } from '../../utils/helpers';

const getInitials = (name = '') =>
  name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

const DoctorCard = ({ doctor, settings }) => {
  const commission = settings?.adminCommissionPercentage || 10;
  const fees = calculateTotalFee(doctor.consultationFee, commission);
  const name = doctor.userId?.name || '';

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start space-x-4">
        {/* Initials Avatar */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {name ? getInitials(name) : <FiUser />}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="text-primary-600 text-sm font-medium">{doctor.specialization}</p>
          <p className="text-gray-500 text-sm">{doctor.qualification}</p>

          <div className="flex items-center space-x-4 mt-2 text-sm">
            <span className="flex items-center text-yellow-500">
              <FiStar className="fill-current mr-1" />
              {doctor.averageRating.toFixed(1)} ({doctor.totalRatings})
            </span>
            <span className="flex items-center text-gray-600 dark:text-gray-400">
              <FiClock className="mr-1" />
              {doctor.experience} yrs
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <FiDollarSign /> Consultation Fee
            </div>
            <div className="text-xl font-bold text-primary-600">${fees.total}</div>
            <div className="text-xs text-gray-500">
              Doctor: ${doctor.consultationFee} + Platform ({commission}%): ${fees.commission}
            </div>
          </div>
          <Link to={`/doctors/${doctor._id}`} className="btn-primary">
            Book Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;