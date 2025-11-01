// The API key is now hardcoded.
const API_BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

import { TmdbDetails, TmdbSearchResult, TmdbVideo, TmdbSeasonDetails } from '../types';

const TMDB_API_KEY = 'ddb1bdf6aa91bdf335797853884b0c1d';

const tmdbFetch = async <T>(endpoint: string, params: Record<string, string> = {}): Promise<T> => {
    const url = new URL(`${API_BASE_URL}/${endpoint}`);
    url.searchParams.append('api_key', TMDB_API_KEY);
    url.searchParams.append('language', 'pt-BR');
    for (const key in params) {
        url.searchParams.append(key, params[key]);
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`TMDb API request failed: ${errorData.status_message || response.statusText}`);
    }
    return response.json();
}

export const searchContent = async (query: string): Promise<TmdbSearchResult | null> => {
    // Clean up query: remove common tags like (HD), (DUBLADO), etc. and year.
    const cleanedQuery = query.replace(/\s*\([^)]*\)|\d{4}/g, '').trim();
    if (!cleanedQuery) return null;
    
    const data = await tmdbFetch<{ results: TmdbSearchResult[] }>('search/multi', { query: cleanedQuery });
    // Return the first result that is a movie or tv show and has a backdrop
    return data.results.find(r => (r.media_type === 'movie' || r.media_type === 'tv') && r.backdrop_path) || data.results[0] || null;
}

export const getContentDetails = async (id: number, type: 'movie' | 'tv'): Promise<TmdbDetails> => {
    return tmdbFetch<TmdbDetails>(`${type}/${id}`);
}

export const getTvSeasonDetails = async (tvId: number, seasonNumber: number): Promise<TmdbSeasonDetails> => {
    return tmdbFetch<TmdbSeasonDetails>(`tv/${tvId}/season/${seasonNumber}`);
}

export const getContentVideos = async (id: number, type: 'movie' | 'tv'): Promise<TmdbVideo[]> => {
    const data = await tmdbFetch<{ results: TmdbVideo[] }>(`${type}/${id}/videos`);
    // Filter for official trailers on YouTube
    const trailers = data.results.filter(v => v.site === 'YouTube' && v.type === 'Trailer');
    return trailers.sort((a, b) => (b.official === a.official) ? 0 : b.official ? 1 : -1); // Prioritize official trailers
}