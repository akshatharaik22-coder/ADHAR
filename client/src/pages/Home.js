import { Link } from 'react-router-dom';
import { ArrowRightIcon, BallotIcon, BarChartIcon, ClockIcon, LockIcon, MailIcon, ShieldCheckIcon, UserCheckIcon } from '../components/Icons';

const STEPS = [
  { icon: UserCheckIcon, title: 'Verify your Aadhaar', text: 'Enter your 12-digit Aadhaar number. We check that you are a registered voter who has not voted yet.' },
  { icon: MailIcon, title: 'Confirm with an OTP', text: 'A one-time password is sent to your registered email. It works once and expires in 5 minutes.' },
  { icon: BallotIcon, title: 'Cast your vote', text: 'Choose your candidate, review your selection and confirm. Your vote is recorded securely.' },
];

const FEATURES = [
  { icon: ShieldCheckIcon, title: 'One voter, one vote', text: 'Duplicate voting is blocked by the server and protected again inside the database.' },
  { icon: LockIcon, title: 'Protected sessions', text: 'Voting endpoints accept only a signed, short-lived token issued after OTP verification.' },
  { icon: MailIcon, title: 'Single-use OTP', text: 'OTPs are randomly generated, expire in 5 minutes and are locked after 5 wrong attempts.' },
  { icon: ClockIcon, title: 'Auto sign-out', text: 'Your voting session ends automatically after 15 minutes of verification.' },
  { icon: UserCheckIcon, title: 'Privacy first', text: 'Your Aadhaar number is masked on screen and never sent back by the server.' },
  { icon: BarChartIcon, title: 'Transparent results', text: 'Live results with vote counts and percentages are open for everyone to see.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><ShieldCheckIcon size={16} /> Secure online voting system</span>
            <h1>Your vote. Verified. <span className="accent">Protected.</span></h1>
            <p className="hero-lead">
              AadhaarVoteGuard lets registered voters cast a ballot online in three simple steps, using
              Aadhaar verification and an email one-time password.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-accent btn-lg">Cast your vote <ArrowRightIcon size={18} /></Link>
              <Link to="/results" className="btn btn-glass btn-lg">View live results</Link>
            </div>
            <ul className="hero-points">
              <li>Aadhaar-verified</li><li>OTP protected</li><li>One vote per voter</li>
            </ul>
          </div>

          <div className="hero-card" aria-hidden="true">
            <div className="hero-card-head"><ShieldCheckIcon size={18} /> Voter verification</div>
            <div className="hero-row done"><span>1</span> Aadhaar number checked</div>
            <div className="hero-row done"><span>2</span> OTP verified</div>
            <div className="hero-row active"><span>3</span> Ready to vote</div>
            <div className="hero-ballot">
              <div className="mini-cand selected"><i /> <b>Your choice</b><em>Selected</em></div>
              <div className="mini-cand"><i /> <b>Candidate</b></div>
              <div className="mini-cand"><i /> <b>Candidate</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>How voting works</h2>
          <p>Three quick steps from verification to confirmation.</p>
        </div>
        <div className="grid grid-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <article className="card step-card" key={title}>
              <span className="step-num">{i + 1}</span>
              <div className="icon-badge"><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>Built with security in mind</h2>
            <p>Every part of the flow is designed to keep the election fair.</p>
          </div>
          <div className="grid grid-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <article className="card feature-card" key={title}>
                <div className="icon-badge soft"><Icon size={20} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="cta-band">
          <div>
            <h2>Ready to vote?</h2>
            <p>Keep your Aadhaar number and your registered email inbox handy.</p>
          </div>
          <Link to="/login" className="btn btn-accent btn-lg">Start voting <ArrowRightIcon size={18} /></Link>
        </div>
      </section>
    </>
  );
}
