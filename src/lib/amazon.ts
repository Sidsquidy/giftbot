import * as cheerio from 'cheerio';

export async function scrapeAmazonProduct(url: string) {
  try {
    // Basic validation
    if (!url.includes('amazon')) {
      throw new Error('Invalid Amazon URL');
    }

    // Use a proxy or robust headers in production. This is a simple MVP implementation.
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    if (!response.ok) {
        console.error('Amazon fetch failed:', response.status, response.statusText);
        // Fallback for demo if blocking occurs
        return null;
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $('#productTitle').text().trim() || 
                  $('meta[property="og:title"]').attr('content') || 
                  'Unknown Product';
    
    // Price scraping is tricky. Look for multiple selectors.
    let price = 0;
    const priceText = $('.a-price .a-offscreen').first().text().trim() || 
                      $('#price_inside_buybox').text().trim() || 
                      $('#priceblock_ourprice').text().trim() ||
                      $('.a-color-price').first().text().trim();
    
    if (priceText) {
        // Remove currency symbols and commas
        const cleanPrice = priceText.replace(/[^0-9.]/g, '');
        price = parseFloat(cleanPrice);
    }

    const image = $('#landingImage').attr('src') || 
                  $('#imgBlkFront').attr('src') || 
                  $('meta[property="og:image"]').attr('content') || 
                  '';

    return {
      title,
      price,
      image,
      url
    };
  } catch (error) {
    console.error('Error scraping Amazon:', error);
    return null;
  }
}
