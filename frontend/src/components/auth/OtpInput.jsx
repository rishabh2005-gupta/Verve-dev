import { useRef } from 'react';

// Six-digit OTP boxes styled after Instagram's confirmation code screen.
// Supports automatic focus advance, paste, and backspace/arrow navigation.
export function OtpInput({ value = '', onChange, disabled = false, hasError = false }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const updateAt = (index, nextDigit) => {
    const arr = [...digits];
    arr[index] = nextDigit;
    onChange(arr.join(''));
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      updateAt(index, '');
      return;
    }
    const char = raw[raw.length - 1];
    updateAt(index, char);
    if (index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) refs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, 5);
    refs.current[focusIdx]?.focus();
  };

  return (
    <div className="grid grid-cols-6 gap-2.5 w-full" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className={`w-full aspect-square max-h-[60px] text-center text-xl font-semibold tabular-nums rounded-[14px] border bg-white dark:bg-[#1C1B1E] text-[#171619] dark:text-[#FAF3EC] focus:outline-none transition-colors ${
            hasError
              ? 'border-rose-500 dark:border-[#F07178]'
              : 'border-[#CFC2B8] dark:border-[#49464D] focus:border-[#A83D68] dark:focus:border-[#D77F91]'
          }`}
        />
      ))}
    </div>
  );
}
