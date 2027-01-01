type Props = {
  className?: string;
  size?: number;
};

export default function Logo({ className = '', size = 48 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
    >
      <circle
        cx="50"
        cy="50"
        r="40"
        stroke="#047857"
        strokeWidth="8"
        strokeDasharray="251.4"
        strokeDashoffset="251.4"
        className="draw-circle"
      />
      <rect x="28" y="36" width="36" height="5" rx="2.5" fill="#1E293B" />
      <rect x="28" y="48" width="36" height="5" rx="2.5" fill="#1E293B" />
      <rect x="28" y="60" width="24" height="5" rx="2.5" fill="#1E293B" />
      <polyline
        points="56,64 60,70 70,55"
        stroke="#15803D"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeDasharray="34"
        strokeDashoffset="34"
        className="draw-check-2"
      />
    </svg>
  );
}
