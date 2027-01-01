import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useApi } from '../components/useApi';
function Quiz({ quiz, run }) {
  const [answers, setAnswers] = useState([]), [result, setResult] = useState(null);
  return <section><h2>{quiz.title}</h2>{quiz.questions.map((q, i) => <fieldset key={q._id}><legend>{q.prompt}</legend>{q.options.map((o, j) => <label key={j}><input type="radio" name={q._id} onChange={() => { const a = [...answers]; a[i] = j; setAnswers(a); }} /> {o}</label>)}</fieldset>)}
    <button onClick={async () => setResult(await run('post', `/quizzes/${quiz._id}/attempt`, { answers }, 'Quiz submitted'))}>Submit quiz</button>{result && <p>Score: {result.score}/{result.total}</p>}</section>;
}
export default function Course() {
  const { id } = useParams(), { user } = useSelector(s => s.auth);
  const { data, msg, run } = useApi('/courses/' + id);
  if (!data) return <p>{msg || 'Loading…'}</p>;
  const { course, sections, lessons, quizzes, reviews, enrollment } = data;
  const student = user?.role === 'student';
  const review = e => { e.preventDefault(); run('post', `/courses/${id}/reviews`, Object.fromEntries(new FormData(e.target)), 'Review posted'); };
  return <><h1>{course.title}</h1><p>{course.description}</p>{msg && <p role="status">{msg}</p>}
    {student && !enrollment && <button onClick={() => run('post', '/enrollments/' + id, {}, 'Enrolled')}>Enroll</button>}
    {enrollment && <p><progress value={enrollment.progress} max="100" /> {enrollment.progress}% complete</p>}
    {sections.map(s => <section key={s._id}><h2>{s.title}</h2><ul className="list">{lessons.filter(l => l.section === s._id).map(l => <li key={l._id}><b>{l.title}</b><p>{l.description}</p>
      {l.videoUrl && <a href={l.videoUrl} target="_blank" rel="noreferrer">Watch video</a>}
      {enrollment && (enrollment.completed.includes(l._id) ? <small>Completed</small> : <button onClick={() => run('post', `/progress/${l._id}/complete`, {}, 'Lesson completed')}>Mark complete</button>)}</li>)}</ul></section>)}
    {enrollment && quizzes.map(q => <Quiz key={q._id} quiz={q} run={run} />)}
    <h2>Reviews</h2>{reviews.length === 0 && <p>No reviews yet.</p>}{reviews.map(r => <p key={r._id}><b>{r.student?.name}</b> rated {r.rating}/5: {r.comment}</p>)}
    {enrollment && <form onSubmit={review}><input name="rating" type="number" min="1" max="5" placeholder="Rating 1 to 5" required /><textarea name="comment" placeholder="Your review" /><button>Post review</button></form>}</>;
}
