import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
export default function Protected({ roles, children }) {
  const { user } = useSelector(s => s.auth);
  if (!user) return <Navigate to="/login" />;
  return roles.includes(user.role) ? children : <Navigate to="/" />;
}
