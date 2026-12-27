/* Логотип Paperis: чёрный знак с минималистичным пером и искрой */
export function BrandLogo({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="10"
        fill="#0B0E13"
        stroke="#F4ECD6"
        strokeOpacity="0.34"
        strokeWidth="1.2"
      />
      {/* Изящный наконечник перьевой ручки */}
      <path
        d="M18 7.5L25.5 18.5L21 25.5H15L10.5 18.5L18 7.5Z"
        stroke="#F4ECD6"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M18 7.5V16.2"
        stroke="#F4ECD6"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18.2" r="1.9" fill="#F4ECD6" />
      <path
        d="M14 28.2H22"
        stroke="#F4ECD6"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
    </svg>
  );
}
