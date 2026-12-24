const USER_ID = '105933542';

const clean = (text = '') =>
  text.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&').trim();

export async function getBooks(shelf) {
  try {

    const url = `https://www.goodreads.com/review/custom_widget/${USER_ID}?shelf=${shelf}&num_books=20&widget_id=${Date.now()}`;
    const response = await fetch(url);
    const code = await response.text();

    const html = code.replaceAll('\\"', '"').replaceAll('\\/', '/').replaceAll("\\'", "'").replaceAll('\\n', '\n');

    return html
      .split('class="gr_custom_each_container_')
      .slice(1)
      .map((chunk) => ({
        title: clean(chunk.match(/class="gr_custom_title_[^>]*>\s*<a [^>]*>([^<]*)/)?.[1]),
        author: clean(chunk.match(/class="gr_custom_author_[^>]*>\s*by <a [^>]*>([^<]*)/)?.[1]),
      }))
      .filter((book) => book.title);
  } catch {
    return []; 
  }
}