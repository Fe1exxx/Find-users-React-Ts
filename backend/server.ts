import type { Request, Response } from 'express'; 
const express = require('express');
const cors = require('cors');
const pool = require('./src/db.ts');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM users');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при загрузке пользователей' });
  }
});



app.listen(PORT, () => {
  console.log(`✅ Backend запущен на http://localhost:${PORT}`);
});