import React from 'react';

/* The Design Tales wordmark (the user's logo, Figma fDgKp4kC7v769J0BATd1Cg node 497:24164), on every page
   (the user, 2026-12-03: "logo shows on all pages"). */
export default function Logo({ height = 30, className = '' }) {
  return <img src="/brand/designtales.svg" alt="Design Tales" width={Math.round(height * 901 / 508)} height={height} className={'dt-logo ' + className} style={{ display: 'block', height, width: 'auto' }} />;
}
