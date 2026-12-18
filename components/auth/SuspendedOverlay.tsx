import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline';

interface SuspendedOverlayProps {
  visible: boolean;
  initialEmail?: string;
}

type ModalView = 'notice' | 'appeal' | 'submitted';

const SuspendedOverlay: React.FC<SuspendedOverlayProps> = ({ visible, initialEmail = '' }) => {
  const [view, setView] = useState<ModalView>('notice');
  const [email, setEmail] = useState(initialEmail);
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const referenceId = useMemo(() => {
    const code = Math.floor(100000 + Math.random() * 900000);
    return `DPN-SUS-${code}`;
  }, []);

  const suspendedAt = useMemo(() => {
    if (!visible) return '';
    return new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }, [visible]);

  const caseDetails = { referenceId, suspendedAt };

  useEffect(() => {
    if (visible && initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [visible, initialEmail, email]);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedReason = reason.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid registered email address.');
      return;
    }
    if (trimmedReason.length < 10) {
      setFormError('Please provide a brief explanation (at least 10 characters).');
      return;
    }

    setFormError(null);
    setView('submitted');
  };

  const handleReload = () => {
    window.location.reload();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#05070B]/92 backdrop-blur-md animate-suspended-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="suspended-title"
      aria-describedby="suspended-desc"
    >
      {/* Subtle atmospheric dark-red radial wash */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(220, 38, 38, 0.16) 0%, rgba(127, 29, 29, 0.05) 36%, transparent 68%)',
        }}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-lg rounded-2xl bg-[#0E1218] border border-red-500/35 shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden outline-none animate-suspended-card"
      >
        {/* Top crimson accent hairline */}
        <div
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-red-500 to-transparent"
          aria-hidden="true"
        />

        <div className="p-6 sm:p-8">
          {view === 'notice' && (
            <>
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-red-500/12 border border-red-500/30 flex items-center justify-center mb-5 shadow-[0_0_32px_rgba(239,68,68,0.18)]">
                  <ShieldExclamationIcon className="w-8 h-8 text-red-500" aria-hidden="true" />
                </div>

                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-red-400 mb-2">
                  Access Restricted
                </p>

                <h1
                  id="suspended-title"
                  className="text-2xl sm:text-[27px] font-extrabold tracking-tight text-white leading-tight [text-wrap:balance]"
                >
                  YOUR ACCOUNT HAS BEEN SUSPENDED
                </h1>

                <p
                  id="suspended-desc"
                  className="mt-3 text-sm text-gray-300 leading-relaxed max-w-md"
                >
                  Access to your DUPOIN portal has been temporarily restricted following a security and compliance review. Login and trading functions are currently unavailable.
                </p>
              </div>

              <div className="mt-6 border-y border-white/10 divide-y divide-white/10 text-sm">
                <div className="flex items-center justify-between py-3 gap-4">
                  <span className="text-gray-400">Account Status</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-red-400 whitespace-nowrap">
                    <ExclamationTriangleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Suspended
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 gap-4">
                  <span className="text-gray-400">Restriction Scope</span>
                  <span className="text-gray-100 font-medium text-right">Login &amp; Trading Access</span>
                </div>
                <div className="flex items-center justify-between py-3 gap-4">
                  <span className="text-gray-400">Reference ID</span>
                  <span className="font-mono tabular-nums text-gray-100 font-medium tracking-wide">
                    {caseDetails.referenceId}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 gap-4">
                  <span className="text-gray-400">Recorded At</span>
                  <span className="font-mono tabular-nums text-gray-200 text-xs sm:text-sm">
                    {caseDetails.suspendedAt}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setView('appeal')}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] text-white text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E1218] whitespace-nowrap"
                >
                  Appeal Suspension
                </button>
                <button
                  type="button"
                  onClick={handleReload}
                  className="sm:w-auto py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 active:scale-[0.99] text-gray-200 border border-white/10 text-sm font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 whitespace-nowrap"
                >
                  <ArrowPathIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Reload Page
                </button>
              </div>
            </>
          )}

          {view === 'appeal' && (
            <form onSubmit={handleAppealSubmit} className="space-y-4">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setView('notice');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white transition-colors mb-4 focus-visible:outline-none focus-visible:underline"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  Back to notice
                </button>

                <h2 id="suspended-title" className="text-xl font-bold text-white tracking-tight">
                  Submit Review Appeal
                </h2>
                <p id="suspended-desc" className="mt-1 text-sm text-gray-400">
                  Reference <span className="font-mono tabular-nums text-gray-200">{caseDetails.referenceId}</span>
                </p>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="appeal-email" className="block text-xs font-medium text-gray-300 mb-1.5">
                  Registered Email
                </label>
                <input
                  id="appeal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg bg-[#161B24] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/25"
                />
              </div>

              <div>
                <label htmlFor="appeal-reason" className="block text-xs font-medium text-gray-300 mb-1.5">
                  Reason for Review
                </label>
                <textarea
                  id="appeal-reason"
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you believe this suspension should be reviewed..."
                  className="w-full rounded-lg bg-[#161B24] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/25 resize-none"
                />
              </div>

              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 active:scale-[0.99] text-white text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 whitespace-nowrap"
                >
                  Send Appeal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setView('notice');
                  }}
                  className="py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-sm font-medium transition-colors duration-150 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {view === 'submitted' && (
            <div className="text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-4">
                <CheckCircleIcon className="w-8 h-8 text-emerald-400" aria-hidden="true" />
              </div>
              <h2 id="suspended-title" className="text-xl font-bold text-white tracking-tight">
                Appeal Request Submitted
              </h2>
              <p id="suspended-desc" className="mt-2 text-sm text-gray-300 leading-relaxed max-w-sm mx-auto">
                Your appeal under case <span className="font-mono tabular-nums text-white">{caseDetails.referenceId}</span> has been recorded. Our compliance team will follow up at <span className="text-white">{email}</span>.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setView('notice')}
                  className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  Back to Notice
                </button>
                <button
                  type="button"
                  onClick={handleReload}
                  className="py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-sm font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <ArrowPathIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Reload
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 pt-4 border-t border-white/8 text-center text-[11px] tracking-[0.16em] uppercase text-gray-500">
            DUPOIN Compliance &amp; Risk Department
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SuspendedOverlay;
