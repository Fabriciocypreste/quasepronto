import { Movie } from '../types';

const IPTV_LIST_URL = 'https://chemorena.com/filmes/filmes.txt';
const IPTV_CHANNELS_URL = 'https://chemorena.com/filmes/canais.txt';

// A list of CORS proxy services to try in order. This provides resilience
// in case one of the services is down or rate-limiting requests.
const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=', // Primary choice
  'https://corsproxy.io/?',            // Fallback
];

/**
 * Parses the raw M3U text data into an array of Movie objects.
 * @param {string} textData - The raw M3U playlist content.
 * @returns {Movie[]} An array of parsed Movie objects.
 */
const parseM3UData = (textData: string): Movie[] => {
  const lines = textData.split('\n').filter(line => line.trim() !== '' && !line.startsWith('#EXTM3U'));
  const movies: Movie[] = [];

  for (let i = 0; i < lines.length; i += 2) {
    const infoLine = lines[i];
    const streamUrl = lines[i + 1];

    if (!infoLine || !streamUrl || !infoLine.startsWith('#EXTINF')) {
      continue; // Skip malformed entries
    }
    
    // Example infoLine: #EXTINF:-1 tvg-id="" tvg-name="A BALEIA" tvg-logo="..." group-title="FILMES - DRAMA",A BALEIA
    
    const logoMatch = infoLine.match(/tvg-logo="([^"]*)"/);
    const logoUrl = logoMatch ? logoMatch[1] : `https://picsum.photos/seed/${i}/200/300`; // Fallback logo

    const categoryMatch = infoLine.match(/group-title="([^"]*)"/);
    const category = categoryMatch ? categoryMatch[1].trim() : 'Geral';

    const title = infoLine.split(',').pop()?.trim() || 'Untitled';
    
    if (streamUrl) {
       movies.push({
          id: `${i}-${title}`, // Create a more unique ID
          category,
          title,
          logoUrl,
          streamUrl: streamUrl.trim(),
          year: 0, // Placeholder year, will be replaced later
      });
    }
  }

  if (movies.length === 0) {
      console.warn("Parsing finished, but no movies were extracted. The M3U format might have changed or the response was empty.");
  }
  return movies;
};


/**
 * Fetches the movie list from a remote URL using a series of CORS proxies for resilience.
 * It tries each proxy in order until one successfully returns data.
 * @returns {Promise<Movie[]>} A promise that resolves to an array of Movie objects.
 */
export const fetchAndParseMovies = async (): Promise<Movie[]> => {
  let lastError: Error | null = null;

  for (const proxy of CORS_PROXIES) {
    const proxiedUrl = `${proxy}${encodeURIComponent(IPTV_LIST_URL)}`;
    try {
      const response = await fetch(proxiedUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const textData = await response.text();

      // If the response is empty, treat it as an error and try the next proxy.
      if (!textData.trim()) {
          throw new Error('Empty response from proxy');
      }

      const movies = parseM3UData(textData);
      
      // We got a response and parsed it.
      return movies;

    } catch (error) {
      console.warn(`Failed to fetch or parse using proxy ${proxy}:`, error);
      lastError = error as Error; // Save the error and continue to the next proxy.
    }
  }

  // If the loop completes without returning, all proxies have failed.
  console.error("Failed to fetch movie list from all available proxies.", lastError);
  // Re-throw the last encountered error to be displayed in the UI.
  throw lastError || new Error("Could not load movie data. Please check your network connection.");
};


/**
 * Parses the raw M3U channel data, filtering out movies and series.
 * @param {string} textData - The raw M3U playlist content.
 * @returns {Movie[]} An array of Movie objects representing channels.
 */
const parseChannelsM3U = (textData: string): Movie[] => {
  const lines = textData.split('\n').filter(line => line.trim() !== '' && !line.startsWith('#EXTM3U'));
  const channels: Movie[] = [];

  for (let i = 0; i < lines.length; i += 2) {
    const infoLine = lines[i];
    const streamUrl = lines[i + 1];

    if (!infoLine || !streamUrl || !infoLine.startsWith('#EXTINF')) {
      continue; // Skip malformed entries
    }

    const logoMatch = infoLine.match(/tvg-logo="([^"]*)"/);
    const logoUrl = logoMatch ? logoMatch[1] : `https://picsum.photos/seed/channel-${i}/200/200`; // Fallback

    const categoryMatch = infoLine.match(/group-title="([^"]*)"/);
    const category = categoryMatch ? categoryMatch[1].trim() : 'Canais';
    
    // Prefer tvg-name as it's more reliable, then fallback to title after comma
    const nameMatch = infoLine.match(/tvg-name="([^"]*)"/);
    const title = nameMatch ? nameMatch[1].trim() : (infoLine.split(',').pop()?.trim() || 'Canal Desconhecido');
    
    if (streamUrl) {
       channels.push({
          id: `channel-${i}-${title.replace(/\s/g, '-')}`, // Unique ID
          category,
          title,
          logoUrl,
          streamUrl: streamUrl.trim(),
          year: new Date().getFullYear(),
      });
    }
  }

  if (channels.length === 0) {
      console.warn("Channel parsing complete, but no channels were extracted. The M3U format may have changed, the response was empty, or all items were filtered out.");
  }
  return channels;
};

/**
 * Fetches the channel list from the remote URL using CORS proxies.
 * @returns {Promise<Movie[]>} A promise that resolves to an array of channel Movie objects.
 */
export const fetchAndParseChannels = async (): Promise<Movie[]> => {
  let lastError: Error | null = null;

  for (const proxy of CORS_PROXIES) {
    const proxiedUrl = `${proxy}${encodeURIComponent(IPTV_CHANNELS_URL)}`;
    try {
      const response = await fetch(proxiedUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const textData = await response.text();

      if (!textData.trim()) {
          throw new Error('Empty response from proxy');
      }

      const channels = parseChannelsM3U(textData);
      return channels;

    } catch (error) {
      console.warn(`Failed to fetch or parse channels using proxy ${proxy}:`, error);
      lastError = error as Error;
    }
  }

  console.error("Failed to fetch channel list from all available proxies.", lastError);
  throw lastError || new Error("Could not load channel data. Please check your network connection.");
};


/**
 * Parses a custom channel list in format: title,streamUrl,logoUrl or title | streamUrl | logoUrl
 * @param {string} textData - The raw text data.
 * @returns {Movie[]} An array of parsed Movie objects.
 */
export const parseCustomChannelList = (textData: string): Movie[] => {
  const lines = textData.split('\n').filter(line => line.trim() !== '');
  const channels: Movie[] = [];

  lines.forEach((line, index) => {
    // Handle both comma and pipe separators
    const parts = line.includes('|') ? line.split('|') : line.split(',');
    
    if (parts.length >= 3) {
      const title = parts[0].trim();
      const streamUrl = parts[1].trim();
      const logoUrl = parts[2].trim();
      
      if (title && streamUrl && logoUrl) {
        channels.push({
          id: `custom-${index}-${title.replace(/\s/g, '-')}`, // More robust ID
          category: 'Canais Customizados',
          title,
          logoUrl,
          streamUrl,
          year: new Date().getFullYear(),
        });
      }
    }
  });

  return channels;
};