import mongoose from 'mongoose';
import { createApp } from './app.js';
const { MONGODB_URI, WEB_ORIGIN = 'http://localhost:3100', API_PORT = '4000', NODE_ENV } = process.env;
const production = NODE_ENV === 'production';
if (production && !MONGODB_URI) throw new Error('Set MONGODB_URI.');
await mongoose.connect(MONGODB_URI ?? 'mongodb://127.0.0.1:27017/wow', { serverSelectionTimeoutMS: 8000 });
const server = createApp({ webOrigin: WEB_ORIGIN, secure: production }).listen(Number(API_PORT), production ? '0.0.0.0' : '127.0.0.1', () => console.log(`API ready on port ${API_PORT}`));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => server.close(async () => { await mongoose.disconnect(); process.exit(0); }));
