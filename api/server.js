const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const { createClient } = require('redis');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));

const redis = createClient({ url: 'redis://redis:6379' });
redis.connect();

const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

// API ENDPOINTS
app.post('/api/campaigns', upload.single('csv'), async (req, res) => {
  try {
    let emailBuffer = [];
    const BATCH_SIZE = 1000;
    let totalQueued = 0;

    const flushBuffer = async () => {
      if (emailBuffer.length === 0) return;

      const payload = emailBuffer.map(email => JSON.stringify({
        email,
        subject: req.body.subject || 'Special Offer',
        content: req.body.content || 'Check out our latest deals!',
        timestamp: Date.now()
      }));

      // lPush accepts an array of values in v4
      await redis.lPush('email_queue', payload);
      totalQueued += emailBuffer.length;
      emailBuffer = [];
    };

    const processStream = fs.createReadStream(req.file.path).pipe(csv());

    for await (const row of processStream) {
      if (row.email && row.email.includes('@')) {
        emailBuffer.push(row.email);
        if (emailBuffer.length >= BATCH_SIZE) {
          await flushBuffer();
        }
      }
    }

    // Flush remaining
    await flushBuffer();

    fs.unlinkSync(req.file.path);
    res.json({ success: true, total: totalQueued, message: 'Campaign started successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/queue', async (req, res) => {
  try {
    const length = await redis.lLen('email_queue');
    res.json({ queue: Number(length) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Unsubscribe Endpoint
app.get('/api/unsubscribe', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).send('Email reference missing.');
    }

    await redis.sAdd('suppressed_emails', email);

    res.send(`
      <div style="font-family: sans-serif; text-align: center; padding: 50px;">
        <h1 style="color: #10b981;">Unsubscribed</h1>
        <p>You have been successfully removed from our mailing list.</p>
        <p style="color: #666;">${email}</p>
      </div>
    `);
  } catch (error) {
    res.status(500).send('Error processing request.');
  }
});

// Frontend fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(3000, () => {
  console.log('🚀 BulkMailX running on port 3000');
});
