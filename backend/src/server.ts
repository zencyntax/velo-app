// backend/src/server.ts
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'velo-backend' });
});

app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`Velo Backend berjalan di http://localhost:${PORT}`);
});