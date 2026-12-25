const id = import.meta.env.SPOTIFY_CLIENT_ID ?? process.env.SPOTIFY_CLIENT_ID;
const secret = import.meta.env.SPOTIFY_CLIENT_SECRET ?? process.env.SPOTIFY_CLIENT_SECRET;
const refreshToken = import.meta.env.SPOTIFY_REFRESH_TOKEN ?? process.env.SPOTIFY_REFRESH_TOKEN;


// short lived access token
async function getAccessToken() {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(`${id}:${secret}`) },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
  });
  if (!response.ok) throw new Error(`Spotify login failed (${response.status})`);
  return (await response.json()).access_token;
}

// type 'artists' or 'tracks'
export async function getTop(type) {
  if (!id || !secret || !refreshToken) return []; // no keys, so show the typed list
  try {
    const token = await getAccessToken();
    // short_term ~= past four weeks
    const response = await fetch(`https://api.spotify.com/v1/me/top/${type}?limit=5&time_range=short_term`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(`Spotify request failed (${response.status})`);
    const { items } = await response.json();
    return items.map((item) => ({
      name: item.name,
      artist: item.artists?.map((a) => a.name).join(', '),
      url: item.external_urls.spotify,
    }));
  } catch (error) {
    console.warn(error.message); 
    return [];
  }
}
