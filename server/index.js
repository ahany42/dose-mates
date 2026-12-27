import app from './src/app.js';

if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Dose Mates API on http://localhost:${port}`));
}

export default app;
