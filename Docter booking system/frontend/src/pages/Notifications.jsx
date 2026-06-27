import { useState, useEffect } from 'react';
import api from '../services/api';
import { FiBell, FiCheck } from 'react-icons/fi';
import { NotificationsSkeleton } from '../components/common/Skeleton';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data.notifications);
    } catch {} finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    fetchNotifications();
  };

  const typeIcons = {
    booking: '📅', reminder: '⏰', completion: '✅', approval: '🎉', rejection: '❌', cancellation: '🚫', info: 'ℹ️',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-page-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <button onClick={markAllRead} className="btn-secondary text-sm">Mark all as read</button>
      </div>

      {loading ? (
        <NotificationsSkeleton />
      ) : notifications.length === 0 ? (
        <div className="card text-center py-12">
          <FiBell className="text-4xl mx-auto text-gray-400 mb-2" />
          <p className="text-gray-500">No notifications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n._id} className={`card ${!n.isRead ? 'border-l-4 border-primary-500' : ''}`}>
              <div className="flex justify-between items-start">
                <div className="flex gap-3">
                  <span className="text-2xl">{typeIcons[n.type]}</span>
                  <div>
                    <h3 className="font-semibold">{n.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                {!n.isRead && (
                  <button onClick={() => markRead(n._id)} className="text-primary-600">
                    <FiCheck />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;