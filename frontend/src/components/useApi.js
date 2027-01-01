import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
export function useApi(url) {
  const [data, setData] = useState(null), [msg, setMsg] = useState('');
  const err = e => setMsg(e.response?.data?.message || 'Cannot reach the server');
  const load = useCallback(() => api.get(url).then(r => setData(r.data)).catch(err), [url]);
  useEffect(() => { load(); }, [load]);
  const run = async (method, path, body, done = 'Saved') => {
    try { const r = await api[method](path, body); setMsg(done); await load(); return r.data; } catch (e) { err(e); }
  };
  return { data, msg, run };
}
