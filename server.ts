import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { LocalOfficeDatabase } from './src/database/sqliteDatabase';

const PORT = 3000;
const DB_PATH = path.resolve(process.cwd(), 'data', 'felix-office.db');

async function startServer() {
  const db = new LocalOfficeDatabase(DB_PATH);
  await db.init();

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Tasks API
  app.get('/api/tasks', (_req, res) => {
    try {
      res.json(db.listTasks());
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/tasks', (req, res) => {
    try {
      const created = db.createTask(req.body ?? {});
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.patch('/api/tasks/:id', (req, res) => {
    try {
      const updated = db.updateTask(req.params.id, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/tasks/:id', (req, res) => {
    try {
      const deleted = db.deleteTask(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Reminders API
  app.get('/api/reminders', (_req, res) => {
    try {
      res.json(db.listReminders());
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/reminders', (req, res) => {
    try {
      const created = db.createReminder(req.body ?? {});
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.patch('/api/reminders/:id', (req, res) => {
    try {
      const updated = db.updateReminder(req.params.id, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Reminder not found' });
        return;
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/reminders/:id', (req, res) => {
    try {
      const deleted = db.deleteReminder(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Reminder not found' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // Settings API
  app.get('/api/settings', (_req, res) => {
    try {
      res.json(db.getSettings());
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.patch('/api/settings', (req, res) => {
    try {
      const updated = db.updateSettings(req.body ?? {});
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // Mount Vite middleware in dev or serve static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FELIX OFFICE ASSISTANT server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
