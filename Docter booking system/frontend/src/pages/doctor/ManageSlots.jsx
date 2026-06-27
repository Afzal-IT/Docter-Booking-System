import { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  FiPlus, FiTrash2, FiChevronLeft, FiChevronRight,
  FiClock, FiCalendar, FiCheck, FiAlertCircle, FiX,
} from 'react-icons/fi';

/* ─── Constants ─────────────────────────────────────────────── */
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_COLORS = {
  monday:    'from-violet-500 to-indigo-600',
  tuesday:   'from-blue-500 to-cyan-600',
  wednesday: 'from-teal-500 to-emerald-600',
  thursday:  'from-amber-500 to-orange-600',
  friday:    'from-rose-500 to-pink-600',
  saturday:  'from-purple-500 to-fuchsia-600',
  sunday:    'from-red-500 to-rose-600',
};

const DEFAULT_SLOTS = [{ startTime: '09:00', endTime: '09:30' }];

const initSchedule = () =>
  DAYS.reduce((acc, day) => ({
    ...acc,
    [day]: { enabled: false, slots: [...DEFAULT_SLOTS.map(s => ({ ...s }))] },
  }), {});

/* ─── Helpers ────────────────────────────────────────────────── */
const toLocalISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const getDayName = (date) =>
  date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

const addMinutes = (timeStr, minutes) => {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

const formatTime12 = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${((h % 12) || 12)}:${String(m).padStart(2, '0')} ${ampm}`;
};

/* ─── Sub-components ─────────────────────────────────────────── */
const SlotRow = ({ slot, idx, day, onUpdate, onRemove, isLast }) => {
  const handleStartChange = (val) => {
    onUpdate(idx, 'startTime', val);
    onUpdate(idx, 'endTime', addMinutes(val, 30));
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm group animate-page-fade-in">
      <FiClock className="text-gray-400 flex-shrink-0 text-sm" />
      <div className="flex items-center gap-1.5 flex-1">
        <input
          type="time"
          value={slot.startTime}
          onChange={(e) => handleStartChange(e.target.value)}
          className="input-field !py-1.5 !text-sm text-center min-w-0"
        />
        <span className="text-gray-400 text-xs font-medium">→</span>
        <input
          type="time"
          value={slot.endTime}
          onChange={(e) => onUpdate(idx, 'endTime', e.target.value)}
          className="input-field !py-1.5 !text-sm text-center min-w-0"
        />
      </div>
      <span className="text-xs text-gray-400 hidden sm:block whitespace-nowrap">
        {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
      </span>
      <button
        onClick={() => onRemove(idx)}
        className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0"
        title="Remove slot"
      >
        <FiTrash2 size={14} />
      </button>
    </div>
  );
};

/* ─── Main Calendar Component ────────────────────────────────── */
const MiniCalendar = ({ selectedDate, onSelect, blockedDates, schedule }) => {
  const [viewDate, setViewDate] = useState(new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells = [];
  // blank cells before month start (shift so monday=0)
  const startOffset = (firstDay === 0 ? 6 : firstDay - 1);
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const isBlocked = (date) =>
    blockedDates.some((bd) => new Date(bd).toDateString() === date.toDateString());

  const hasSlots = (date) => {
    const day = getDayName(date);
    return schedule[day]?.enabled && schedule[day].slots.length > 0;
  };

  const isPast = (date) => date < today;

  return (
    <div className="select-none">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
        >
          <FiChevronLeft />
        </button>
        <span className="text-sm font-semibold text-gray-800 dark:text-white">
          {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </span>
        <button
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
        >
          <FiChevronRight />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((date, i) => {
          if (!date) return <div key={`blank-${i}`} />;

          const iso = toLocalISODate(date);
          const isSelected = selectedDate && toLocalISODate(selectedDate) === iso;
          const blocked = isBlocked(date);
          const past = isPast(date);
          const slots = hasSlots(date);
          const dayName = getDayName(date);
          const isToday = date.toDateString() === today.toDateString();

          return (
            <button
              key={iso}
              onClick={() => !past && onSelect(date)}
              disabled={past}
              className={`
                relative aspect-square rounded-lg text-xs font-medium transition-all duration-150
                ${past ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'cursor-pointer'}
                ${isSelected
                  ? 'bg-primary-600 text-white shadow-md scale-110 z-10'
                  : blocked && !past
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-500'
                    : slots && !past
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      : !past
                        ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                        : ''
                }
                ${isToday && !isSelected ? 'ring-2 ring-primary-400 ring-offset-1' : ''}
              `}
              title={`${date.toDateString()}${blocked ? ' (Blocked)' : slots ? ` — ${schedule[dayName]?.slots.length} slot(s)` : ''}`}
            >
              {date.getDate()}
              {slots && !past && !isSelected && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-500" />
              )}
              {blocked && !past && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-red-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 text-xs text-gray-500 flex-wrap">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" />Has slots</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />Blocked</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary-500 inline-block" />Selected</span>
      </div>
    </div>
  );
};

/* ─── Page ───────────────────────────────────────────────────── */
const ManageSlots = () => {
  const [schedule, setSchedule] = useState(initSchedule());
  const [blockedDates, setBlockedDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSchedule(); }, []);

  const fetchSchedule = async () => {
    try {
      const { data } = await api.get('/doctors/profile/me');
      const doc = data.data;
      if (doc.availableDays?.length > 0) {
        const newSchedule = initSchedule();
        doc.availableDays.forEach((d) => {
          if (newSchedule[d.day]) {
            newSchedule[d.day] = { enabled: true, slots: d.slots.length > 0 ? d.slots : [...DEFAULT_SLOTS.map(s => ({ ...s }))] };
          }
        });
        setSchedule(newSchedule);
      }
      if (doc.blockedDates) setBlockedDates(doc.blockedDates.map((d) => new Date(d)));
    } catch {
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  const selectedDay = selectedDate ? getDayName(selectedDate) : null;
  const dayData = selectedDay ? schedule[selectedDay] : null;

  /* Slot CRUD for selected day */
  const addSlot = useCallback(() => {
    if (!selectedDay) return;
    const lastSlot = schedule[selectedDay].slots.at(-1);
    const newStart = lastSlot ? addMinutes(lastSlot.endTime, 0) : '09:00';
    const newEnd = addMinutes(newStart, 30);
    setSchedule((prev) => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        enabled: true,
        slots: [...prev[selectedDay].slots, { startTime: newStart, endTime: newEnd }],
      },
    }));
  }, [selectedDay, schedule]);

  const removeSlot = useCallback((idx) => {
    if (!selectedDay) return;
    setSchedule((prev) => {
      const slots = prev[selectedDay].slots.filter((_, i) => i !== idx);
      return { ...prev, [selectedDay]: { ...prev[selectedDay], slots, enabled: slots.length > 0 } };
    });
  }, [selectedDay]);

  const updateSlot = useCallback((idx, field, value) => {
    if (!selectedDay) return;
    setSchedule((prev) => {
      const slots = [...prev[selectedDay].slots];
      slots[idx] = { ...slots[idx], [field]: value };
      return { ...prev, [selectedDay]: { ...prev[selectedDay], slots } };
    });
  }, [selectedDay]);

  const toggleDayEnabled = useCallback(() => {
    if (!selectedDay) return;
    setSchedule((prev) => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        enabled: !prev[selectedDay].enabled,
        slots: prev[selectedDay].slots.length ? prev[selectedDay].slots : [...DEFAULT_SLOTS.map(s => ({ ...s }))],
      },
    }));
  }, [selectedDay]);

  /* Block / unblock the selected date */
  const toggleBlock = useCallback(() => {
    if (!selectedDate) return;
    const isBlocked = blockedDates.some((d) => d.toDateString() === selectedDate.toDateString());
    if (isBlocked) {
      setBlockedDates((prev) => prev.filter((d) => d.toDateString() !== selectedDate.toDateString()));
    } else {
      setBlockedDates((prev) => [...prev, new Date(selectedDate)]);
    }
  }, [selectedDate, blockedDates]);

  const isSelectedBlocked = selectedDate
    ? blockedDates.some((d) => d.toDateString() === selectedDate.toDateString())
    : false;

  /* Save */
  const handleSave = async () => {
    const availableDays = DAYS.filter((d) => schedule[d].enabled && schedule[d].slots.length > 0)
      .map((d) => ({ day: d, slots: schedule[d].slots }));
    // #region agent log
    fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'ManageSlots.jsx:handleSave:pre',message:'save clicked',data:{availableDaysCount:availableDays.length,availableDays,enabledDays:DAYS.filter((d)=>schedule[d].enabled)},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    setSaving(true);
    try {
      const res = await api.put('/doctors/availability', {
        availableDays,
        blockedDates: blockedDates.map((d) => d.toISOString()),
      });
      // #region agent log
      fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'ManageSlots.jsx:handleSave:success',message:'save API success',data:{savedDays:res.data?.data},timestamp:Date.now(),hypothesisId:'A,E'})}).catch(()=>{});
      // #endregion
      toast.success('Availability saved!');
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7755/ingest/3b9a5771-6582-4fb0-975d-95a21a50b5d4',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'58a40e'},body:JSON.stringify({sessionId:'58a40e',location:'ManageSlots.jsx:handleSave:error',message:'save API failed',data:{status:err.response?.status,message:err.response?.data?.message,errors:err.response?.data?.errors},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  /* ─── Skeleton ─── */
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-8 w-56 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card h-80 bg-gray-100 dark:bg-gray-700" />
          <div className="card h-80 bg-gray-100 dark:bg-gray-700" />
        </div>
      </div>
    );
  }

  /* ─── Render ─── */
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-page-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Slots</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Pick a date → configure recurring time slots for that day of the week
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saving ? (
            <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</>
          ) : (
            <><FiCheck /> Save All Changes</>
          )}
        </button>
      </div>

      <div className="grid md:grid-cols-5 gap-6">
        {/* ── Left: Calendar ── */}
        <div className="md:col-span-2 space-y-4">
          <div className="card">
            <MiniCalendar
              selectedDate={selectedDate}
              onSelect={setSelectedDate}
              blockedDates={blockedDates}
              schedule={schedule}
            />
          </div>

          {/* Active days summary */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Active Days
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((day) => (
                <button
                  key={day}
                  onClick={() => {
                    // Find next occurrence of this day
                    const today = new Date();
                    const todayDow = today.getDay(); // 0=Sun
                    const targetDow = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(day);
                    let diff = targetDow - todayDow;
                    if (diff < 0) diff += 7;
                    if (diff === 0) diff = 0;
                    const next = new Date(today);
                    next.setDate(today.getDate() + diff);
                    next.setHours(0, 0, 0, 0);
                    setSelectedDate(next);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize transition-all ${
                    schedule[day].enabled
                      ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 ring-1 ring-green-300'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  }`}
                >
                  {day.slice(0, 3)} {schedule[day].enabled ? `(${schedule[day].slots.length})` : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: Slot Editor ── */}
        <div className="md:col-span-3">
          {selectedDate ? (
            <div className="space-y-4 animate-page-fade-in">
              {/* Day Header */}
              <div className={`card bg-gradient-to-r ${DAY_COLORS[selectedDay]} text-white`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-white/70 text-xs uppercase tracking-wider mb-1">
                      {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <h2 className="text-2xl font-bold capitalize">{selectedDay}</h2>
                    <p className="text-white/80 text-sm mt-1">
                      Slots configured here apply every <span className="font-semibold capitalize">{selectedDay}</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {/* Enable/Disable toggle */}
                    <button
                      onClick={toggleDayEnabled}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        dayData?.enabled
                          ? 'bg-white/20 text-white hover:bg-white/30'
                          : 'bg-white/10 text-white/60 hover:bg-white/20'
                      }`}
                    >
                      {dayData?.enabled ? '✓ Day Active' : 'Day Inactive'}
                    </button>
                    {/* Block date */}
                    <button
                      onClick={toggleBlock}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelectedBlocked
                          ? 'bg-red-400/30 text-red-100 hover:bg-red-400/50'
                          : 'bg-white/10 text-white/60 hover:bg-white/20'
                      }`}
                    >
                      {isSelectedBlocked ? '🚫 Unblock This Date' : '🚫 Block This Date'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Blocked notice */}
              {isSelectedBlocked && (
                <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm animate-page-fade-in">
                  <FiAlertCircle className="flex-shrink-0" />
                  <span>This specific date is blocked — patients cannot book on <strong>{selectedDate.toLocaleDateString()}</strong></span>
                </div>
              )}

              {/* Slots */}
              {dayData?.enabled ? (
                <div className="card space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                      <FiClock className="text-primary-500" />
                      Time Slots ({dayData.slots.length})
                    </h3>
                    <button
                      onClick={addSlot}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-xl transition-colors"
                    >
                      <FiPlus size={14} /> Add Slot
                    </button>
                  </div>

                  <div className="space-y-2">
                    {dayData.slots.map((slot, idx) => (
                      <SlotRow
                        key={idx}
                        slot={slot}
                        idx={idx}
                        day={selectedDay}
                        onUpdate={updateSlot}
                        onRemove={removeSlot}
                        isLast={idx === dayData.slots.length - 1}
                      />
                    ))}
                  </div>

                  {dayData.slots.length === 0 && (
                    <div className="text-center py-6 text-gray-400">
                      <FiClock className="text-3xl mx-auto mb-2 opacity-40" />
                      <p className="text-sm">No slots yet — click "Add Slot" to begin</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="card text-center py-10 text-gray-400">
                  <FiCalendar className="text-4xl mx-auto mb-3 opacity-40" />
                  <p className="font-medium text-gray-500 dark:text-gray-400">
                    This day is currently inactive
                  </p>
                  <p className="text-sm mt-1">Click <strong>"Day Active"</strong> above to enable slots for every {selectedDay}</p>
                </div>
              )}

              {/* Quick time presets */}
              {dayData?.enabled && (
                <div className="card">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">⚡ Quick Add Presets</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Morning 9–12', slots: ['09:00','09:30','10:00','10:30','11:00','11:30'] },
                      { label: 'Afternoon 1–4', slots: ['13:00','13:30','14:00','14:30','15:00','15:30'] },
                      { label: 'Evening 5–8', slots: ['17:00','17:30','18:00','18:30','19:00','19:30'] },
                    ].map(({ label, slots: times }) => (
                      <button
                        key={label}
                        onClick={() => {
                          const newSlots = times.map((t) => ({ startTime: t, endTime: addMinutes(t, 30) }));
                          setSchedule((prev) => ({
                            ...prev,
                            [selectedDay]: { ...prev[selectedDay], slots: newSlots, enabled: true },
                          }));
                        }}
                        className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-gray-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-600 dark:text-gray-400 hover:text-primary-600 transition-colors"
                      >
                        {label}
                      </button>
                    ))}
                    <button
                      onClick={() => setSchedule((prev) => ({
                        ...prev,
                        [selectedDay]: { ...prev[selectedDay], slots: [], enabled: false },
                      }))}
                      className="px-3 py-1.5 text-xs rounded-xl border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Prompt to select a date */
            <div className="card h-full flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4">
                <FiCalendar className="text-4xl text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Select a Date</h3>
              <p className="text-gray-400 text-sm mt-2 max-w-xs">
                Click any future date on the calendar to configure time slots for that day of the week
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageSlots;