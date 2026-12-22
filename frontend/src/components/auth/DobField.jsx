import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { IgActionSheet } from './IgActionSheet';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function calculateAge(day, month, year) {
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function isFutureDate(day, month, year) {
  const chosen = new Date(year, month, day);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return chosen.getTime() > today.getTime();
}

export function DobField({ dob, onChange, error = '' }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  const [draftDay, setDraftDay] = useState(dob.day);
  const [draftMonth, setDraftMonth] = useState(dob.month);
  const [draftYear, setDraftYear] = useState(dob.year);

  const age = calculateAge(dob.day, dob.month, dob.year);
  const formattedDate = `${dob.day} ${MONTHS[dob.month]} ${dob.year}`;

  const daysInMonth = new Date(draftYear, draftMonth + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const years = Array.from({ length: 110 }, (_, i) => currentYear - i);

  const openSheet = () => {
    setDraftDay(dob.day);
    setDraftMonth(dob.month);
    setDraftYear(dob.year);
    setPickerOpen(true);
  };

  const applySelection = () => {
    const safeDay = Math.min(draftDay, new Date(draftYear, draftMonth + 1, 0).getDate());
    onChange({ day: safeDay, month: draftMonth, year: draftYear });
    setPickerOpen(false);
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={openSheet}
        className={`w-full h-[64px] px-4 rounded-[14px] border text-left flex items-center justify-between transition-colors bg-white dark:bg-[#1C1B1E] cursor-pointer ${
          error
            ? 'border-rose-500 dark:border-[#F07178]'
            : 'border-[#CFC2B8] dark:border-[#49464D] hover:border-[#A83D68]'
        }`}
      >
        <div className="flex flex-col justify-center">
          <span
            className={`text-[11px] font-medium leading-tight ${
              error
                ? 'text-rose-600 dark:text-[#F07178]'
                : 'text-[#6E5664] dark:text-[#9E97A1]'
            }`}
          >
            Birthday ({age} {age === 1 ? 'year' : 'years'} old)
          </span>
          <span className="text-[16px] text-[#171619] dark:text-[#FAF3EC] mt-0.5 tabular-nums">
            {formattedDate}
          </span>
        </div>

        {error && (
          <AlertCircle className="w-5 h-5 text-rose-500 dark:text-[#F07178] shrink-0" />
        )}
      </button>

      {error && (
        <p className="mt-2 px-1 text-[13px] leading-snug text-rose-600 dark:text-[#F07178]">
          {error}
        </p>
      )}

      <IgActionSheet
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Set date"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#6E5664] dark:text-[#A69AA2] mb-1">
                Day
              </label>
              <select
                value={Math.min(draftDay, daysInMonth)}
                onChange={(e) => setDraftDay(Number(e.target.value))}
                className="w-full h-12 px-3 rounded-xl border border-[#CFC2B8] dark:border-[#49464D] bg-[#FAF3EC] dark:bg-[#1C1B1E] text-sm tabular-nums focus:outline-none focus:border-[#A83D68]"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#6E5664] dark:text-[#A69AA2] mb-1">
                Month
              </label>
              <select
                value={draftMonth}
                onChange={(e) => setDraftMonth(Number(e.target.value))}
                className="w-full h-12 px-2 rounded-xl border border-[#CFC2B8] dark:border-[#49464D] bg-[#FAF3EC] dark:bg-[#1C1B1E] text-sm focus:outline-none focus:border-[#A83D68]"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {m.slice(0, 3)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#6E5664] dark:text-[#A69AA2] mb-1">
                Year
              </label>
              <select
                value={draftYear}
                onChange={(e) => setDraftYear(Number(e.target.value))}
                className="w-full h-12 px-3 rounded-xl border border-[#CFC2B8] dark:border-[#49464D] bg-[#FAF3EC] dark:bg-[#1C1B1E] text-sm tabular-nums focus:outline-none focus:border-[#A83D68]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="flex-1 h-11 rounded-full border border-[#CFC2B8] dark:border-[#49464D] text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={applySelection}
              className="flex-1 h-11 rounded-full bg-[#A83D68] hover:bg-[#8E3156] text-[#FAF3EC] text-sm font-semibold cursor-pointer"
            >
              Set
            </button>
          </div>
        </div>
      </IgActionSheet>
    </div>
  );
}
