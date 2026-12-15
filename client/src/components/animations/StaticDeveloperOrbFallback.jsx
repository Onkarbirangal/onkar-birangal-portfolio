function StaticDeveloperOrbFallback({ className = "" }) {
  return <div
    aria-hidden="true"
    className={`pointer-events-none flex items-center justify-center ${className}`}
  >
      <svg
    viewBox="0 0 200 200"
    className="w-full h-full opacity-80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
        <defs>
          <linearGradient id="orb-grad" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="76" stroke="url(#orb-grad)" strokeOpacity="0.28" strokeDasharray="4 6" />
        <ellipse
    cx="100"
    cy="100"
    rx="84"
    ry="34"
    transform="rotate(-24 100 100)"
    stroke="#22D3EE"
    strokeOpacity="0.45"
    strokeWidth="1.2"
  />
        <ellipse
    cx="100"
    cy="100"
    rx="84"
    ry="34"
    transform="rotate(32 100 100)"
    stroke="#8B5CF6"
    strokeOpacity="0.45"
    strokeWidth="1.2"
  />
        <polygon
    points="100,44 148,72 148,128 100,156 52,128 52,72"
    stroke="url(#orb-grad)"
    strokeOpacity="0.7"
    strokeWidth="1.4"
    fill="url(#orb-grad)"
    fillOpacity="0.09"
  />
        <polygon
    points="100,62 132,81 132,119 100,138 68,119 68,81"
    stroke="#A78BFA"
    strokeOpacity="0.55"
    strokeWidth="1"
  />
      </svg>
    </div>;
}
export {
  StaticDeveloperOrbFallback
};
