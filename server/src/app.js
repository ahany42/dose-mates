import express from 'express';
import cookieParser from 'cookie-parser';
import { auth, family } from './account.js';
import { care } from './care.js';
import { push } from './push.js';
import { HttpError } from './http.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  req.body ??= {};
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/api', (req, res, next) => {
  const missing = ['POSTGRES_URL', 'JWT_SECRET'].filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    return res.status(503).json({ error: "Dose Mates isn't set up yet." });
  }
  return next();
});

app.use('/api/auth', auth);
app.use('/api/family', family);
app.use('/api/push', push);
app.use('/api', care);
app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  // Only our own messages are written for people to read; a library's can give away how the server works.
  const message = error instanceof HttpError ? error.message : "That request isn't valid.";
  res.status(status).json({ error: status >= 500 ? 'Something went wrong. Try again.' : message });
});

export default app;
