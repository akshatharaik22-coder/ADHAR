import { useEffect, useRef } from 'react';

// Six separate boxes. Supports typing, backspace, arrow keys and pasting the whole code.
export default function OtpInput({ value, onChange, disabled, hasError }) {
  const refs = useRef([]);
  const digits = value.padEnd(6, ' ').split('');

  useEffect(() => { refs.current[0]?.focus(); }, []);

  const setAt = (index, digit) => {
    const chars = value.padEnd(6, ' ').split('');
    chars[index] = digit;
    onChange(chars.join('').replace(/ /g, '').slice(0, 6));
  };

  const handleChange = (index, e) => {
    const typed = e.target.value.replace(/\D/g, '');
    if (!typed) return;
    if (typed.length > 1) {
      // several digits at once (autofill / paste)
      const merged = (value.slice(0, index) + typed).slice(0, 6);
      onChange(merged);
      refs.current[Math.min(merged.length, 5)]?.focus();
      return;
    }
    setAt(index, typed);
    if (index < 5) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[index].trim()) setAt(index, ' ');
      else if (index > 0) { setAt(index - 1, ' '); refs.current[index - 1]?.focus(); }
    } else if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
    else if (e.key === 'ArrowRight' && index < 5) refs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div className="otp-row" onPaste={handlePaste} role="group" aria-label="6-digit one-time password">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className={`otp-box ${hasError ? 'has-error' : ''}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          value={d.trim()}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
}
