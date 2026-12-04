import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Logo light />
        <p className="footer-note">
          AadhaarVoteGuard is an academic demonstration project (MCA, NMAMIT Nitte). It is not an official
          Election Commission or UIDAI system.
        </p>
        <p className="footer-copy">&copy; {new Date().getFullYear()} AadhaarVoteGuard</p>
      </div>
    </footer>
  );
}
