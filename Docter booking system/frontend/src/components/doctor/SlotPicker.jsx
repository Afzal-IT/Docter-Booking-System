import { useState, useEffect } from 'react';
import api from '../../services/api';
import { format, addDays } from 'date-fns';

const SlotPicker = ({ doctorId, onSelect }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);

  const dates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));

  useEffect(() => {
    if (selectedDate) fetchSlots();
  }, [selectedDate]);

  const fetchSlots = async () => {
    setLoading(true);
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    try {
      const { data } = await api.get(`/doctors/slots/${doctorId}/${dateStr}`);
      // #region agent log
      fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'SlotPicker.jsx:fetchSlots',message:'slots fetched',data:{doctorId,dateStr,slotCount:data.data?.slots?.length??0,message:data.data?.message,day:data.data?.day},timestamp:Date.now(),hypothesisId:'C,E'})}).catch(()=>{});
      // #endregion
      setSlots(data.data.slots);
      setSelectedSlot(null);
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'SlotPicker.jsx:fetchSlots:error',message:'slots fetch failed',data:{doctorId,dateStr,status:err.response?.status,message:err.response?.data?.message},timestamp:Date.now(),hypothesisId:'A,C'})}).catch(()=>{});
      // #endregion
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold mb-2">Select Date</h3>
        <div className="flex overflow-x-auto space-x-2 pb-2">
          {dates.map((date) => (
            <button
              key={date.toISOString()}
              onClick={() => setSelectedDate(date)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg border ${
                selectedDate?.toDateString() === date.toDateString()
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'
              }`}
            >
              <div className="text-xs">{format(date, 'EEE')}</div>
              <div className="font-semibold">{format(date, 'dd')}</div>
            </button>
          ))}
        </div>
      </div>

      {selectedDate && (
        <div>
          <h3 className="font-semibold mb-2">Available Slots</h3>
          {loading ? (
            <p>Loading...</p>
          ) : slots.length === 0 ? (
            <p className="text-gray-500">No slots available</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.startTime}
                  onClick={() => {
                    setSelectedSlot(slot);
                    onSelect?.({ date: selectedDate, ...slot });
                  }}
                  className={`py-2 px-3 rounded-lg border text-sm ${
                    selectedSlot?.startTime === slot.startTime
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-primary-500'
                  }`}
                >
                  {slot.startTime} - {slot.endTime}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SlotPicker;