import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
const call = (type, fn) => createAsyncThunk(type, async (arg, t) => {
  try { return (await fn(arg)).data; } catch (e) { return t.rejectWithValue(e.response?.data?.message || 'Cannot reach the server'); }
});
export const loadMe = call('auth/me', () => api.get('/auth/me'));
export const signIn = call('auth/signIn', ({ mode, ...body }) => api.post('/auth/' + mode, body));
export const signOut = call('auth/out', () => api.post('/auth/logout'));
export default createSlice({
  name: 'auth', initialState: { user: null, ready: false, error: '' }, reducers: {},
  extraReducers: b => b
    .addCase(loadMe.fulfilled, (s, a) => { s.user = a.payload; s.ready = true; })
    .addCase(loadMe.rejected, s => { s.ready = true; })
    .addCase(signIn.fulfilled, (s, a) => { s.user = a.payload; s.error = ''; })
    .addCase(signIn.rejected, (s, a) => { s.error = a.payload; })
    .addCase(signOut.fulfilled, s => { s.user = null; })
}).reducer;
