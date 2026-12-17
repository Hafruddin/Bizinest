import React from 'react';

export const BrandMark = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
    <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" fillOpacity="0.35" />
    <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" fillOpacity="0.35" />
    <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--accent)" />
  </svg>
);

export default BrandMark;
