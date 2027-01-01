import { Link } from 'react-router-dom';
import { useApi } from '../components/useApi';
const values = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); e.target.reset(); return v; };
export function Learning() {
  const mine = useApi('/enrollments/my-courses'), certs = useApi('/certificates/my-certificates');
  return <><h1>My learning</h1>{mine.data?.length === 0 && <p>Nothing yet. <Link to="/">Browse courses</Link></p>}
    <ul className="list">{mine.data?.map(e => <li key={e._id}><Link to={'/courses/' + e.course?._id}>{e.course?.title}</Link><p>{e.progress}% complete</p></li>)}</ul>
    <h2>Certificates</h2>{certs.data?.length === 0 && <p>Finish every lesson in a course to earn one.</p>}
    {certs.data?.map(c => <p key={c._id}>{c.course?.title}: <code>{c.certificateId}</code></p>)}</>;
}
function Builder({ course, run }) {
  const { data, run: edit, msg } = useApi('/courses/' + course._id);
  return <li><Link to={'/courses/' + course._id}>{course.title}</Link> <small>{course.status}</small>{msg && <p>{msg}</p>}
    <details><summary>Edit course and add content</summary>
      <form onSubmit={e => run('put', '/courses/' + course._id, values(e))}><input name="title" defaultValue={course.title} required /><textarea name="description" defaultValue={course.description} required /><button>Save course</button></form>
      <form onSubmit={e => edit('post', `/courses/${course._id}/sections`, values(e))}><input name="title" placeholder="Section title" required /><button>Add section</button></form>
      {data?.sections.map(s => <form key={s._id} onSubmit={e => edit('post', `/sections/${s._id}/lessons`, values(e))}><b>{s.title} ({data.lessons.filter(l => l.section === s._id).length} lessons)</b><input name="title" placeholder="Lesson title" required /><input name="videoUrl" type="url" placeholder="Video URL" /><textarea name="description" placeholder="Description" /><button>Add lesson</button></form>)}</details>
    {['draft', 'rejected'].includes(course.status) && <button onClick={() => run('patch', `/courses/${course._id}/submit`, {}, 'Submitted for review')}>Submit for review</button>}</li>;
}
export function Instructor() {
  const { data, msg, run } = useApi('/instructor/dashboard');
  return <><h1>My courses</h1>{msg && <p role="status">{msg}</p>}
    <form onSubmit={e => run('post', '/courses', values(e), 'Course created')}><input name="title" placeholder="Course title" required /><textarea name="description" placeholder="Description" required /><input name="category" placeholder="Category" /><button>Create course</button></form>
    <ul className="list">{data?.courses.map(c => <Builder key={c._id} course={c} run={run} />)}</ul>
    <h2>Enrolled students</h2>{data?.students.map(e => <p key={e._id}>{e.student?.name} ({e.student?.email}): {e.course?.title}, {e.progress}%</p>)}</>;
}
export function Admin() {
  const sum = useApi('/admin/dashboard'), users = useApi('/admin/users'), pending = useApi('/admin/courses/pending');
  return <><h1>Admin</h1>{sum.data && <p>{sum.data.users} users, {sum.data.courses} courses, {sum.data.enrollments} enrollments</p>}
    <h2>Waiting for approval</h2>{pending.msg && <p role="status">{pending.msg}</p>}{pending.data?.length === 0 && <p>No courses waiting.</p>}
    <ul className="list">{pending.data?.map(c => <li key={c._id}><Link to={'/courses/' + c._id}>{c.title}</Link><p>{c.description}</p><button onClick={() => pending.run('patch', `/courses/${c._id}/approve`, {}, 'Approved')}>Approve</button> <button className="plain" onClick={() => pending.run('patch', `/courses/${c._id}/reject`, {}, 'Rejected')}>Reject</button></li>)}</ul>
    <h2>Users</h2>{users.data?.map(u => <p key={u._id}>{u.name}, {u.email}, {u.role}</p>)}</>;
}
