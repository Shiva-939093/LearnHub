import 'dotenv/config';
import { connectDB } from './config/db.js';
const { default: app } = await import('./app.js');
await connectDB();
app.listen(process.env.PORT || 5000, () => console.log('API running'));
