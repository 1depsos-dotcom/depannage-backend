import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { Resend } from 'resend';

const app = express();

// Basic middleware
app.use(
  cors({
    origin: '*', // eventueel later beperken naar jouw domein
  })
);
app.use(bodyParser.json());

// Resend client (API key komt uit Environment vars op Render)
const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
  console.error('❌ RESEND_API_KEY is niet ingesteld in de environment variables!');
}

const resend = new Resend(resendApiKey);

// Test route
app.get('/', (req, res) => {
  res.send('Depannage backend is running ✅');
});

// Mail endpoint
app.post('/send-email', async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    // Basic validatie
    if (!to || !subject || !html) {
      return res.status(400).json({
        ok: false,
        error: 'Missing fields: to, subject en/of html ontbreken',
      });
    }

    // 📧 Mail versturen via Resend
    const data = await resend.emails.send({
      // LET OP: sandbox afzender gebruiken tot je domein verified is in Resend
      from: 'Depannage SOS <onboarding@resend.dev>',
      to,
      subject,
      html,
    });

    return res.json({
      ok: true,
      data,
    });
  } catch (err) {
    console.error('Email error:', err);

    return res.status(500).json({
      ok: false,
      error: err?.message || 'Onbekende fout bij versturen e-mail',
    });
  }
});

// Server starten
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log('✅ Server running on port ' + port);
});
