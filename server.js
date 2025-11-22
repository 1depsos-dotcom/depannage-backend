import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { Resend } from 'resend';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Resend client (API key komt uit env op Render)
const resend = new Resend(process.env.RESEND_API_KEY);

// Test route
app.get('/', (req, res) => {
  res.send('Depannage backend is running ✅');
});

// Mail endpoint
app.post('/send-email', async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      return res.status(400).json({ ok: false, error: 'Missing fields' });
    }

    const data = await resend.emails.send({
      from: 'Depannage SOS <noreply@depannagesos.com>',
      to,
      subject,
      html
    });

    res.json({ ok: true, data });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log('Server running on port ' + port);
});
