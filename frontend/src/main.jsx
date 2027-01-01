import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import store from './app/store';
import { loadMe, signOut } from './features/authSlice';
import Protected from './routes/Protected';
import Home from './pages/Home';
import Login from './pages/Login';
import Course from './pages/Course';
import { Learning, Instructor, Admin } from './pages/Dashboards';
import './index.css';
function App() {
  const dispatch = useDispatch(), { user, ready } = useSelector(s => s.auth);
  useEffect(() => { dispatch(loadMe()); }, [dispatch]);
  if (!ready) return <main>Loading…</main>;
  const guard = (role, el) => <Protected roles={[role]}>{el}</Protected>;
  return <><nav><Link to="/" className="brand">LearnHub</Link>{user ? <><Link to={user.role === 'student' ? '/learning' : '/' + user.role}>Dashboard</Link><button onClick={() => dispatch(signOut())}>Log out</button></> : <Link to="/login">Log in</Link>}</nav>
    <main key={user?._id}><Routes><Route path="/" element={<Home />} /><Route path="/login" element={<Login />} /><Route path="/courses/:id" element={<Course />} />
      <Route path="/learning" element={guard('student', <Learning />)} /><Route path="/instructor" element={guard('instructor', <Instructor />)} /><Route path="/admin" element={guard('admin', <Admin />)} />
      <Route path="*" element={<p>Page not found.</p>} /></Routes></main></>;
}
createRoot(document.getElementById('root')).render(<Provider store={store}><BrowserRouter><App /></BrowserRouter></Provider>);
