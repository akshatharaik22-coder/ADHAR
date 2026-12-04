import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Voting pages are only for logged-in (OTP-verified) voters.
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}
