import { useEffect, useRef, useState } from 'react';
import { Delete } from 'lucide-react';

interface PhonePasscodeInputProps {
  value: string;
  onChange: (value: string) => void;
  length: number;
  hasError?: boolean;
}

export function PhonePasscodeInput({ value, onChange, length, hasError = false }: PhonePasscodeInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errorFlash, setErrorFlash] = useState(false);
  useEffect(() => {
    if (!hasError) return;
    setErrorFlash(true);
    const timer = window.setTimeout(() => setErrorFlash(false), 580);
    return () => window.clearTimeout(timer);
  }, [hasError]);
  const setDigit = (digit: string) => {
    if (value.length >= length) return;
    onChange(`${value}${digit}`);
    inputRef.current?.focus();
  };
  const removeDigit = () => {
    onChange(value.slice(0, -1));
    inputRef.current?.focus();
  };

  return (
    <div className={`mx-auto mt-4 w-full max-w-[270px] rounded-[24px] border px-5 py-5 transition-[border-color,box-shadow,background-color] duration-150 ${errorFlash ? 'animate-[passcode-shake_580ms_ease-in-out] border-[#f15a5a] bg-[linear-gradient(160deg,#382123,#1a1215_72%)] shadow-[0_0_24px_rgba(241,90,90,.3),inset_0_0_14px_rgba(241,90,90,.1)]' : 'border-[#515b64] bg-[linear-gradient(160deg,#20272d,#11161b_72%)] shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_16px_36px_rgba(0,0,0,.32)]'}`}>
      <label htmlFor="folder-password" className="block text-center font-mono text-xs font-semibold tracking-wide text-[#c5ccd1] uppercase">
        Mã khóa thiết bị
      </label>
      <div className="relative mt-4" onClick={() => inputRef.current?.focus()}>
        <input
          ref={inputRef}
          id="folder-password"
          type="password"
          // Bàn phím số đã có bên dưới; không gọi bàn phím của máy lên che mất.
          inputMode="none"
          autoComplete="off"
          autoFocus
          maxLength={length}
          pattern={`[0-9]{0,${length}}`}
          aria-label={`Mã khóa gồm ${length} chữ số`}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, length))}
          className="absolute left-1/2 top-0 h-px w-px -translate-x-1/2 opacity-0"
        />
        <div className="flex min-h-11 items-center justify-center gap-2.5" aria-hidden="true">
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${errorFlash ? 'border-[#ff7777] bg-[#ff7777] shadow-[0_0_10px_rgba(255,90,90,.5)]' : index < value.length ? 'border-[#e2c681] bg-[#e2c681] shadow-[0_0_10px_rgba(226,198,129,.28)]' : 'border-[#8a9299]/70 bg-transparent'}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Bàn phím số">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={value.length >= length}
            onClick={() => setDigit(digit)}
            className="h-11 rounded-xl border border-white/[0.07] bg-white/[0.045] font-mono text-lg font-medium text-[#f0f1f2] transition hover:border-[#d4b66f]/60 hover:bg-white/[0.1] active:scale-[0.97] disabled:opacity-40"
            aria-label={`Số ${digit}`}
          >
            {digit}
          </button>
        ))}
        <span aria-hidden="true" />
        <button
          type="button"
          disabled={value.length >= length}
          onClick={() => setDigit('0')}
          className="h-11 rounded-xl border border-white/[0.07] bg-white/[0.045] font-mono text-lg font-medium text-[#f0f1f2] transition hover:border-[#d4b66f]/60 hover:bg-white/[0.1] active:scale-[0.97] disabled:opacity-40"
          aria-label="Số 0"
        >
          0
        </button>
        <button
          type="button"
          disabled={value.length === 0}
          onClick={removeDigit}
          className="flex h-11 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-[#c5ccd1] transition hover:border-white/20 hover:bg-white/[0.08] active:scale-[0.97] disabled:opacity-30"
          aria-label="Xóa chữ số cuối"
        >
          <Delete className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
