import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { appConfig, sessionConfig } from './config.js';
import authRouter from './routes/auth.js';
import apiRouter from './routes/api.js';
import { resolveUserBySession } from './services/userStore.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser(sessionConfig.secret));

app.use((req, _res, next) => {
  const sessionId = req.signedCookies[sessionConfig.cookieName];
  if (sessionId) {
    req.user = resolveUserBySession(sessionId);
  }
  next();
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/auth', authRouter);
app.use('/api', apiRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'not found' });
});

app.use((err, _req, res, _next) => {
  console.error('unhandled error', err);
  res.status(500).json({ message: 'internal error' });
});

app.listen(appConfig.port, () => {
  console.log(`Backend listening on port ${appConfig.port}`);
});
