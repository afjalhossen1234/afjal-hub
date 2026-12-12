import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Mail, ArrowRight, RotateCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const EmailVerifyModal: React.FC = () => {
  const { isVerifyOpen, closeVerify, verifyEmailCode, pendingEmail } = useAuth();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let interval: any;
    if (isVerifyOpen && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [isVerifyOpen, timer]);

  if (!isVerifyOpen) return null;

  const handleDigitChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const updated = [...code];
    updated[index] = val;
    setCode(updated);

    // Auto focus next input
    if (val && index < 5) {
      const nextInput = document.getElementById(`digit-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      setErrorMsg('Please enter all 6 digits of the code.');
      return;
    }

    const res = await verifyEmailCode(fullCode);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        setSuccessMsg('');
      }, 2000);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleResend = () => {
    setCanResend(false);
    setTimer(60);
    setErrorMsg('');
    alert(`A fresh 6-digit verification code has been dispatched to ${pendingEmail}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        onClick={closeVerify}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 sm:p-8 z-10 text-center">
        
        {/* Close Button */}
        <button
          onClick={closeVerify}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center mx-auto mb-3 text-cyan-400 shadow-glow-cyan">
          <Mail className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-black text-white">Verify Your Email</h2>
        <p className="text-xs text-slate-300 mt-1">
          We've sent a 6-digit confirmation code to:
        </p>
        <p className="text-xs font-mono font-bold text-cyan-300 mt-0.5">{pendingEmail}</p>

        {errorMsg && (
          <div className="my-3 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="my-3 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-center gap-1.5 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 6 Digit Inputs */}
        <form onSubmit={handleVerify} className="mt-5 space-y-5">
          <div className="flex items-center justify-center gap-2">
            {code.map((digit, idx) => (
              <input
                key={idx}
                id={`digit-${idx}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                className="w-11 h-13 sm:w-12 sm:h-14 bg-slate-950 border border-slate-700 rounded-xl text-center font-mono font-bold text-lg sm:text-xl text-cyan-300 focus:outline-none focus:border-cyan-400 focus:shadow-glow-cyan"
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full btn-neon-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
          >
            <span>Complete Verification</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Resend Code */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400">
          {canResend ? (
            <button
              onClick={handleResend}
              className="text-cyan-400 font-bold hover:underline flex items-center justify-center gap-1 mx-auto"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Resend Verification Code</span>
            </button>
          ) : (
            <span>Resend code in <strong className="text-cyan-300 font-mono">{timer}s</strong></span>
          )}
        </div>

      </div>
    </div>
  );
};
