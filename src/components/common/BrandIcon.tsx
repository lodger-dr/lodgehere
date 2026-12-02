import React from "react";

interface BrandIconProps {
  className?: string;
}

/**
 * Shared LH squircle logo mark matching the favicon and PWA app icons.
 */
export const BrandIcon: React.FC<BrandIconProps> = ({ className = "w-8 h-8" }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="512" height="512" rx="116" fill="#121417" />
    <path d="M114 224 L172 184 L172 308 L252 308 L252 362 L114 362 Z" fill="#FFFFFF" />
    <path
      d="M186 174 L246 134 L246 226 L314 182 L398 234 L398 362 L340 362 L340 266 L314 248 L246 292 L186 292 Z"
      fill="#FFFFFF"
    />
    <path d="M268 284 L326 246 L326 362 L268 362 Z" fill="#F45B2A" />
  </svg>
);
