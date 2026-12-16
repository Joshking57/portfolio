export default function Icon({ cat }) {
  const common = { viewBox: "0 0 48 48", "aria-hidden": true };
  if (cat === "video")
    return (<svg {...common} fill="currentColor"><path d="M14 8v32l28-16z" /></svg>);
  if (cat === "design")
    return (<svg {...common} fill="currentColor"><circle cx="17" cy="17" r="11" /><rect x="22" y="22" width="22" height="22" rx="3" opacity=".7" /></svg>);
  if (cat === "app")
    return (<svg {...common} fill="none" stroke="currentColor" strokeWidth="4"><rect x="12" y="4" width="24" height="40" rx="5" /><path d="M20 38h8" /></svg>);
  if (cat === "web")
    return (<svg {...common} fill="none" stroke="currentColor" strokeWidth="4"><rect x="4" y="8" width="40" height="32" rx="4" /><path d="M4 18h40" /></svg>);
  return (
    <svg {...common} fill="currentColor">
      <rect x="5" y="5" width="16" height="16" rx="3" />
      <rect x="27" y="5" width="16" height="16" rx="3" opacity=".6" />
      <rect x="5" y="27" width="16" height="16" rx="3" opacity=".6" />
      <rect x="27" y="27" width="16" height="16" rx="3" />
    </svg>
  );
}
