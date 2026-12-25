const USERNAME = '3ewc3';

const clean = (text = '') =>
  text.replaceAll('&#39;', "'").replaceAll('&#039;', "'").replaceAll('&apos;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&').trim();

// handle half star scores
const stars = (rating) => (rating ? '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : '') : '');

export async function getFilms(count = 5) {
  try {
    const response = await fetch(`https://letterboxd.com/${USERNAME}/rss/`, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; personal-website)' },
    });
    if (!response.ok) throw new Error(`Letterboxd request failed (${response.status})`);
    const feed = await response.text();

    return feed
      .split('<item>')
      .slice(1)
      .map((item) => {
        const get = (tag) => clean(item.match(new RegExp(`<${tag}>([^<]*)`))?.[1]);
        return {
          title: get('letterboxd:filmTitle'),
          year: get('letterboxd:filmYear'),
          rating: stars(Number(get('letterboxd:memberRating'))),
          url: get('link'),
        };
      })
      .filter((film) => film.title)
      .slice(0, count);
  } catch (error) {
    console.warn(error.message);
    return [];
  }
}