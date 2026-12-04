// Small inline SVG icon set (no external library needed).
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const make = (paths) => function Icon({ size = 20, ...rest }) {
  return <svg {...base} width={size} height={size} {...rest}>{paths}</svg>;
};

export const ShieldCheckIcon = make(<><path d="M12 3l8 3v6c0 5-3.4 8.2-8 9.5C7.4 20.2 4 17 4 12V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>);
export const MailIcon = make(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>);
export const LockIcon = make(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>);
export const UserCheckIcon = make(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5S14.900 16.600 15.500 20" /><path d="M16.500 11l2 2 3.500-4" /></>);
export const BallotIcon = make(<><path d="M4 14h16v6H4z" /><path d="M8 14l-1-4h10l-1 4" /><path d="M10 10V4l4 2-4 2" /></>);
export const BarChartIcon = make(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>);
export const ClockIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const CheckIcon = make(<path d="M5 12.500l4.500 4.500L19 7.500" />);
export const AlertIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7.500v5M12 16.500h.01" /></>);
export const InfoIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>);
export const ArrowRightIcon = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowLeftIcon = make(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const RefreshIcon = make(<><path d="M20 11a8 8 0 10-2.300 5.700" /><path d="M20 4v7h-7" /></>);
export const LogoutIcon = make(<><path d="M9 4H5a1 1 0 00-1 1v14a1 1 0 001 1h4" /><path d="M16 8l4 4-4 4M20 12H9" /></>);
export const TrophyIcon = make(<><path d="M8 4h8v5a4 4 0 01-8 0z" /><path d="M8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3" /><path d="M12 13v4M8 20h8M10 17h4" /></>);
export const UsersIcon = make(<><circle cx="9" cy="8" r="3" /><path d="M3 19c.5-3 2.800-4.800 6-4.800s5.500 1.800 6 4.800" /><path d="M16 5.200a3 3 0 010 5.600M18 14.500c1.800.6 3 2.100 3.400 4.500" /></>);
