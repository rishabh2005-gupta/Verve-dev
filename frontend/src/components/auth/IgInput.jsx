import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Check, Loader2 } from 'lucide-react';

// Rounded Instagram-style outlined input with floating inner label and inline error icon.
export function IgInput({
  id,
  label,
  type = 'text',
  value = '',
  onChange,
  onKeyDown,
  error = '',
  status = null, // null | 'checking' | 'available' | 'error'
  autoFocus = false,
  inputMode,
  maxLength,
  placeholder = ' ',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const hasValue = String(value).length > 0;
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="w-full">
      <div
        className={`relative rounded-[14px] border transition-colors bg-white dark:bg-[#1C1B1E] ${
          error
            ? 'border-rose-500 dark:border-[#F07178]'
            : 'border-[#CFC2B8] dark:border-[#49464D] focus-within:border-[#A83D68] dark:focus-within:border-[#D77F91]'
        }`}
      >
        <input
          id={id}
          type={resolvedType}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          autoFocus={autoFocus}
          inputMode={inputMode}
          maxLength={maxLength}
          placeholder={placeholder}
          className="peer w-full h-[58px] px-4 pt-4 pb-1 pr-11 text-[15px] text-[#171619] dark:text-[#FAF3EC] bg-transparent rounded-[14px] focus:outline-none"
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-4 transition-all duration-150 ${
            error
              ? 'text-rose-600 dark:text-[#F07178]'
              : 'text-[#6E5664] dark:text-[#9E97A1]'
          } ${
            hasValue
              ? 'top-2 text-[11px] font-medium'
              : 'top-1/2 -translate-y-1/2 text-[15px] peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium'
          }`}
        >
          {label}
        </label>

        {/* Right slot: eye toggle, status icon, or red alert icon */}
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {status === 'checking' && (
            <Loader2 className="w-4 h-4 animate-spin text-[#9E97A1]" />
          )}
          {status === 'available' && !error && (
            <Check className="w-5 h-5 text-emerald-500" strokeWidth={2.5} />
          )}
          {error && (
            <AlertCircle
              className="w-5 h-5 text-rose-500 dark:text-[#F07178]"
              aria-hidden="true"
            />
          )}
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="p-1 text-[#6E5664] dark:text-[#A69AA2] hover:text-[#171619] dark:hover:text-[#FAF3EC] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-1.5 px-1 text-[13px] leading-snug text-rose-600 dark:text-[#F07178]">
          {error}
        </p>
      )}
    </div>
  );
}
