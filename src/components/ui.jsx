import React from 'react';
import { Check, AlertCircle, Coffee } from 'lucide-react';

export function Button({ children, onClick, variant = 'primary', size = 'md', disabled, type = 'button', style }) {
  const base = {
    fontFamily: 'var(--font-body)', fontWeight: 700, border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer', display: 'inline-flex',
    alignItems: 'center', justifyContent: 'center', gap: 8,
    transition: 'transform .15s ease, background .15s ease, opacity .15s ease',
    opacity: disabled ? 0.5 : 1, borderRadius: 999,
  };
  const sizes = {
    sm: { padding: '8px 16px', fontSize: 13 },
    md: { padding: '13px 26px', fontSize: 15 },
    lg: { padding: '16px 32px', fontSize: 16 },
  };
  const variants = {
    primary: { background: 'var(--caramel)', color: '#1E140F' },
    dark: { background: 'var(--espresso)', color: 'var(--cream)' },
    outline: { background: 'transparent', color: 'var(--espresso)', border: '1.5px solid var(--espresso)' },
    outlineLight: { background: 'transparent', color: 'var(--cream)', border: '1.5px solid rgba(250,243,232,0.5)' },
    ghost: { background: 'rgba(30,20,15,0.06)', color: 'var(--espresso)' },
    danger: { background: '#B14A3E', color: '#fff' },
    ice: { background: 'var(--ice)', color: '#0D2B33' },
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(0.97)'; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return (
    <label style={{ display: 'block', marginBottom: 18 }}>
      <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--espresso)', marginBottom: 7, opacity: 0.75 }}>{label}</span>
      {children}
    </label>
  );
}

export const inputStyle = {
  width: '100%', padding: '13px 15px', borderRadius: 12,
  border: '1.5px solid rgba(30,20,15,0.15)', fontSize: 15,
  fontFamily: 'var(--font-body)', background: '#fff', color: 'var(--espresso)',
  boxSizing: 'border-box', outline: 'none',
};

export function ErrorText({ children }) {
  return <span style={{ color: '#B14A3E', fontSize: 12.5, marginTop: 6, display: 'block' }}>{children}</span>;
}

export function Row({ label, value, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 14, fontWeight: bold ? 800 : 500, borderTop: bold ? '1px solid rgba(30,20,15,0.1)' : 'none', marginTop: bold ? 6 : 0 }}>
      <span style={{ opacity: bold ? 1 : 0.6 }}>{label}</span><span>{value}</span>
    </div>
  );
}

export function Toast({ msg, kind }) {
  return (
    <div style={{
      position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 200,
      background: kind === 'error' ? '#B14A3E' : 'var(--espresso)', color: '#fff',
      padding: '12px 22px', borderRadius: 999, fontSize: 14, fontWeight: 600,
      display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      animation: 'floatIn .25s ease',
    }}>
      {kind === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
      {msg}
    </div>
  );
}

export function CupBadge({ signature }) {
  return (
    <div style={{
      width: 56, height: 56, borderRadius: signature ? '24px 24px 24px 4px' : '50%',
      background: signature ? 'linear-gradient(145deg, #6B4226, #3B2415)' : 'linear-gradient(145deg, #D9AE7C, #A9744A)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      <Coffee size={26} color={signature ? '#E8C79A' : '#3B2415'} strokeWidth={2} />
    </div>
  );
}

export function IcedCoffeeArt() {
  return (
    <svg viewBox="0 0 420 480" style={{ width: '100%', maxWidth: 360, height: 'auto' }} aria-hidden="true">
      <defs>
        <linearGradient id="glassFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3E6D3" />
          <stop offset="18%" stopColor="#D9AE7C" />
          <stop offset="45%" stopColor="#9C6A3F" />
          <stop offset="100%" stopColor="#5B3A22" />
        </linearGradient>
        <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="12%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="88%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.35)" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="452" rx="120" ry="14" fill="rgba(30,20,15,0.18)" />
      <path d="M120 130 L300 130 L272 420 Q210 440 148 420 Z" fill="url(#glassFill)" />
      <path d="M120 130 L300 130 L272 420 Q210 440 148 420 Z" fill="url(#glassBody)" />
      <path d="M120 130 L300 130 L296 152 L124 152 Z" fill="#FBF4E9" opacity="0.9" />
      <path d="M128 150 Q210 100 292 150 Q290 168 210 172 Q130 168 128 150Z" fill="#FBF4E9" />
      <path d="M150 140 Q210 112 270 140" stroke="#EADFC8" strokeWidth="4" fill="none" strokeLinecap="round" />
      <g opacity="0.9">
        <rect x="150" y="200" width="42" height="42" rx="8" fill="#E7F6FA" opacity="0.85" transform="rotate(8 171 221)" />
        <rect x="210" y="240" width="46" height="46" rx="8" fill="#EAF8FB" opacity="0.8" transform="rotate(-10 233 263)" />
        <rect x="165" y="300" width="40" height="40" rx="8" fill="#E4F5F9" opacity="0.75" transform="rotate(14 185 320)" />
      </g>
      <rect x="222" y="60" width="14" height="200" rx="7" fill="#E5533D" transform="rotate(8 229 160)" />
      <rect x="222" y="60" width="14" height="200" rx="7" fill="#FBF4E9" opacity="0.25" transform="rotate(8 229 160)" />
      <g fill="#FBF4E9" opacity="0.55">
        <circle cx="150" cy="250" r="3.5" />
        <circle cx="270" cy="220" r="2.5" />
        <circle cx="140" cy="330" r="3" />
        <circle cx="280" cy="350" r="4" />
        <circle cx="160" cy="380" r="2.5" />
      </g>
    </svg>
  );
}
