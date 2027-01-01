import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { signIn } from '../features/authSlice';
export default function Login() {
  const [mode, setMode] = useState('login'), dispatch = useDispatch();
  const { user, error } = useSelector(s => s.auth);
  if (user) return <Navigate to={user.role === 'student' ? '/learning' : '/' + user.role} />;
  const submit = e => { e.preventDefault(); dispatch(signIn({ mode, ...Object.fromEntries(new FormData(e.target)) })); };
  return <form onSubmit={submit}><h1>{mode === 'login' ? 'Log in' : 'Create account'}</h1>
    {mode === 'register' && <><input name="name" placeholder="Name" required /><select name="role"><option value="student">Student</option><option value="instructor">Instructor</option></select></>}
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    {error && <p role="alert">{error}</p>}<button>{mode === 'login' ? 'Log in' : 'Create account'}</button>
    <button type="button" className="plain" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New here? Register' : 'Have an account? Log in'}</button></form>;
}
