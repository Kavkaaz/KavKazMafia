import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const CALLBACK_URL = process.env.DISCORD_REDIRECT_URI || `http://localhost:${PORT}/auth/discord/callback`;
const SESSION_SECRET = process.env.SESSION_SECRET;
const ADMIN_IDS = new Set((process.env.ADMIN_DISCORD_IDS || '').split(',').map(x => x.trim()).filter(Boolean));

if (!CLIENT_ID || !CLIENT_SECRET || !SESSION_SECRET) {
  console.error('Bitte DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET und SESSION_SECRET in .env setzen.');
  process.exit(1);
}

app.set('trust proxy', 1);
app.use(session({
  name: 'kavkaz.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.status(200).send('ok'));

app.get('/auth/discord', (req, res) => {
  const state = crypto.randomBytes(24).toString('hex');
  req.session.oauthState = state;
  const params = new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: CALLBACK_URL, response_type: 'code',
    scope: 'identify', state
  });
  res.redirect(`https://discord.com/oauth2/authorize?${params}`);
});

app.get('/auth/discord/callback', async (req, res) => {
  try {
    if (!req.query.code || !req.query.state || req.query.state !== req.session.oauthState) {
      return res.status(400).send('Discord-Anmeldung fehlgeschlagen: ungültiger OAuth-State.');
    }
    delete req.session.oauthState;
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID, client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code', code: String(req.query.code),
        redirect_uri: CALLBACK_URL
      })
    });
    const token = await tokenResponse.json();
    if (!tokenResponse.ok || !token.access_token) return res.status(401).send('Discord-Token konnte nicht bestätigt werden.');
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${token.access_token}` }
    });
    const user = await userResponse.json();
    if (!userResponse.ok || !user.id) return res.status(401).send('Discord-Profil konnte nicht geladen werden.');
    req.session.discordUser = { id: user.id, username: user.global_name || user.username };
    res.redirect('/#home');
  } catch (error) {
    console.error(error);
    res.status(500).send('Interner Fehler bei der Discord-Anmeldung.');
  }
});

app.get('/api/me', (req, res) => {
  const user = req.session.discordUser;
  if (!user) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, username: user.username, isAdmin: ADMIN_IDS.has(user.id) });
});

app.post('/auth/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, '0.0.0.0', () => console.log(`KavKaz Website läuft auf Port ${PORT}`));
