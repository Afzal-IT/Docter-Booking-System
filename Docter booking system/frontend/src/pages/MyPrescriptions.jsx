import { useState, useEffect } from 'react';
import api from '../services/api';
import { PrescriptionsSkeleton } from '../components/common/Skeleton';

const MyPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/prescriptions/user');
        setPrescriptions(data.data);
      } catch {} finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-page-fade-in">
      <h1 className="text-3xl font-bold mb-6">My Prescriptions</h1>

      {loading ? (
        <PrescriptionsSkeleton />
      ) : prescriptions.length === 0 ? (
        <div className="card text-center py-12">No prescriptions yet</div>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <div key={p._id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">Dr. {p.doctorId?.userId?.name}</h3>
                  <p className="text-sm text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs">
                  {p.appointmentId?.date && new Date(p.appointmentId.date).toLocaleDateString()}
                </span>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Diagnosis</h4>
                <p className="text-gray-600 dark:text-gray-400">{p.diagnosis}</p>
              </div>

              <div className="mb-4">
                <h4 className="font-medium mb-2">Medicines</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="p-2 text-left">Medicine</th>
                        <th className="p-2 text-left">Dosage</th>
                        <th className="p-2 text-left">Frequency</th>
                        <th className="p-2 text-left">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.medicines.map((m, i) => (
                        <tr key={i} className="border-t dark:border-gray-700">
                          <td className="p-2">{m.name}</td>
                          <td className="p-2">{m.dosage}</td>
                          <td className="p-2">{m.frequency}</td>
                          <td className="p-2">{m.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {p.advice && (
                <div>
                  <h4 className="font-medium mb-1">Advice</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{p.advice}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPrescriptions;