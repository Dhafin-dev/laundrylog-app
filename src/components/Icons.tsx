import React from "react";

export function LogoMark({ size = 40, variant = "dark" }: { size?: number; variant?: "dark" | "white" }) {
  const bg = variant === "dark" ? "#0F1F2E" : "#FFFFFF";
  const lColor = variant === "dark" ? "#FFFFFF" : "#0F1F2E";
  const q1Color = variant === "dark" ? "#0FB5AE" : "#087572";
  const q2Color = "#FFC93C";

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="LaundryLog Logo">
      <rect width="64" height="64" rx="16" fill={bg} />
      <path d="M16 14H25V40H46V49H16V14Z" fill={lColor} />
      <rect x="34" y="14" width="12" height="12" rx="3" fill={q1Color} />
      <rect x="38" y="30" width="8" height="8" rx="2" fill={q2Color} />
    </svg>
  );
}

export function HourglassIcon({ size = 13, color = "#92400E" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2.5" y="1.5" width="9" height="1.4" rx="0.5" fill={color} />
      <rect x="2.5" y="11.1" width="9" height="1.4" rx="0.5" fill={color} />
      <path d="M3.5 3.2H10.5L7 7L3.5 3.2Z" fill={color} />
      <path d="M7 7L3.5 10.8H10.5L7 7Z" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function EyeIcon({ size = 14, color = "#2B3F52" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 14Q14 5 25 14Q14 23 3 14Z" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="3.5" fill={color} />
    </svg>
  );
}

export function RackIcon({ size = 14, color = "#92400E" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="20" height="20" rx="2" stroke={color} strokeWidth="2" />
      <rect x="4" y="13" width="20" height="2" fill={color} />
      <rect x="8" y="7" width="6" height="4" rx="1" fill={color} />
      <rect x="14" y="17" width="6" height="4" rx="1" fill={color} />
    </svg>
  );
}

export function ScooterIcon({ size = 16, color = "#1D4ED8" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="7.5" width="7.5" height="6.5" rx="1.5" fill={color} />
      <path
        d="M4 17.5C4 15.8 5.4 15 7.5 15H13L14 18.5H18L19.5 10.5H17.5V8.5H21.5C22.3 8.5 22.8 9.2 22.5 10L21.5 14L24 19.5V20.5H4V17.5Z"
        fill={color}
      />
      <rect x="21.5" y="10.5" width="2.5" height="2" rx="1" fill={color} />
      <circle cx="8.5" cy="22" r="2.5" fill={color} />
      <circle cx="21" cy="22" r="2.5" fill={color} />
    </svg>
  );
}

export function ScanQrIcon({ size = 18, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 9V4H9M19 4H24V9M4 19V24H9M19 24H24V19" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="8" y="8" width="5" height="5" rx="1" fill={color} />
      <rect x="15" y="8" width="5" height="5" rx="1" stroke={color} strokeWidth="1.8" />
      <rect x="8" y="15" width="5" height="5" rx="1" stroke={color} strokeWidth="1.8" />
      <rect x="15" y="15" width="5" height="5" rx="1" fill={color} />
    </svg>
  );
}
