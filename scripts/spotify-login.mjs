// Run once (and again every six months):  node scripts/spotify-login.mjs
// It logs you in to Spotify and saves a refresh token in your .env file.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

process.loadEnvFile('.env');
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) throw new Error('Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env first.');

const redirect = 'http://127.0.0.1:8888/callback';
const state = randomUUID(); // proves the reply belongs to this login

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) {
    res.writeHead(404).end();
    return;
  }

  // Swap the one-time code for a refresh token
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: url.searchParams.get('code') ?? '',
      redirect_uri: redirect,
    }),
  });
  const data = await response.json();

  let message = 'Done! You can close this tab.';
  if (data.refresh_token) {
    const rest = readFileSync('.env', 'utf8')
      .split('\n')
      .filter((line) => line && !line.startsWith('SPOTIFY_REFRESH_TOKEN='));
    writeFileSync('.env', [...rest, `SPOTIFY_REFRESH_TOKEN=${data.refresh_token}`, ''].join('\n'));
  } else {
    message = `Login failed: ${data.error_description ?? data.error}`;
  }
  console.log(message);
  res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' }).end(message);
  server.close();
});

server.listen(8888, '127.0.0.1', () => {
  const params = new URLSearchParams({
    client_id: id,
    response_type: 'code',
    redirect_uri: redirect,
    scope: 'user-top-read',
    state,
  });
  console.log('Open this link in your browser:\n');
  console.log(`https://accounts.spotify.com/authorize?${params}`);
});
