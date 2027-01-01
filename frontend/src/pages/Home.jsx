import { Link } from 'react-router-dom';
import { useApi } from '../components/useApi';
export default function Home() {
  const { data, msg } = useApi('/courses');
  return <><h1>Pick a course and start today</h1>{msg && <p role="status">{msg}</p>}
    {!data ? <p>Loading courses…</p> : data.length === 0 ? <p>No courses are published yet.</p> :
      <ul className="list">{data.map(c => <li key={c._id}><Link to={'/courses/' + c._id}>{c.title}</Link><p>{c.description}</p><small>{c.instructor?.name}, {c.level}, {c.price ? '₹' + c.price : 'Free'}</small></li>)}</ul>}</>;
}
