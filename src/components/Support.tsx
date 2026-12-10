import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Coffee, Copy, X } from 'lucide-react';

const UPI_ID = 'naikjay208-1@okicici';
const BMC_URL = 'https://buymeacoffee.com/jaynaik2526';
// No amount, so the payer picks it in their UPI app
const UPI_LINK = `upi://pay?pa=${UPI_ID}&pn=Jay%20Naik&cu=INR&tn=${encodeURIComponent('Summit City')}`;

/** Floating "Buy me a coffee" button on every screen. Opens a pay sheet with the GPay QR. */
export function Support() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="coffee-fab" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Coffee size={16} strokeWidth={1.5} aria-hidden />
        <span>Buy me a coffee</span>
      </button>
      {open && <SupportSheet onClose={() => setOpen(false)} />}
    </>
  );
}

function SupportSheet({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isPhone = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the ID is still on screen to select */
    }
  }

  return (
    <div className="overlay coffee-overlay" onMouseDown={onClose}>
      <div className="coffee" role="dialog" aria-modal="true" aria-labelledby="coffee-title" onMouseDown={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="coffee-close" onClick={onClose} aria-label="Close">
          <X size={18} strokeWidth={1.5} aria-hidden />
        </button>
        <h2 id="coffee-title" className="coffee-title">
          Buy me a coffee
        </h2>
        <p className="coffee-text">
          Summit City is free and stays free. If it helped your prep and you want to say thanks, you can send any amount on
          GPay or any UPI app. Every coffee keeps me building.
        </p>
        <div className="coffee-qr">
          <img src="/support/upi-qr.png" alt="UPI QR code to pay Jay Naik" width={240} height={240} />
        </div>
        <p className="coffee-scan">Scan with GPay, PhonePe, Paytm or any UPI app</p>
        <div className="coffee-id">
          <span className="coffee-upi">{UPI_ID}</span>
          <button type="button" className="btn coffee-copy" onClick={copy} aria-label="Copy UPI ID">
            {copied ? <Check size={16} strokeWidth={1.5} aria-hidden /> : <Copy size={16} strokeWidth={1.5} aria-hidden />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        {isPhone && (
          <a className="btn btn-primary coffee-pay" href={UPI_LINK}>
            Open UPI app to pay
          </a>
        )}
        <div className="coffee-or">
          <span>Outside India</span>
        </div>
        <a className="btn coffee-intl" href={BMC_URL} target="_blank" rel="noopener noreferrer">
          Pay by card on Buy Me a Coffee
          <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />
        </a>
        <p className="coffee-foot">Any amount you like. Thank you, Jay</p>
      </div>
    </div>
  );
}
