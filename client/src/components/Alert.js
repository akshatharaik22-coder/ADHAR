import { AlertIcon, CheckIcon, InfoIcon } from './Icons';

// type: 'error' | 'success' | 'info'
export default function Alert({ type = 'info', children }) {
  if (!children) return null;
  const Icon = type === 'error' ? AlertIcon : type === 'success' ? CheckIcon : InfoIcon;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} />
      <span>{children}</span>
    </div>
  );
}
