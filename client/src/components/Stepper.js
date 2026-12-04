import { CheckIcon } from './Icons';

const STEPS = ['Aadhaar', 'Verify OTP', 'Cast vote', 'Done'];

// current: 0-3
export default function Stepper({ current }) {
  return (
    <ol className="stepper" aria-label="Voting progress">
      {STEPS.map((label, i) => (
        <li key={label} className={i < current ? 'done' : i === current ? 'active' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="step-dot">{i < current ? <CheckIcon size={14} /> : i + 1}</span>
          <span className="step-label">{label}</span>
        </li>
      ))}
    </ol>
  );
}
