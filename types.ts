
export interface Movie {
  id: string;
  category: string;
  title: string;
  logoUrl: string;
  streamUrl:string;
  year: number;
}

export interface MyListItem {
  movie: Movie;
  addedAt: number;
}

export interface Category {
  title: string;
  movies: Movie[];
}

export interface Profile {
  id: string;
  name: string;
  avatarUrl: string;
}

// TMDb API Types
export interface TmdbSearchResult {
    id: number;
    media_type: 'movie' | 'tv';
    name?: string; // For TV
    title?: string; // For Movie
    poster_path: string | null;
    backdrop_path: string | null;
}

export interface TmdbVideo {
    key: string;
    site: 'YouTube';
    type: 'Trailer' | 'Teaser' | 'Clip' | 'Featurette';
    official: boolean;
}

export interface TmdbGenre {
    id: number;
    name: string;
}

export interface TmdbBaseDetails {
    id: number;
    overview: string;
    backdrop_path: string | null;
    poster_path: string | null;
    vote_average: number;
    genres: TmdbGenre[];
}

export interface TmdbMovieDetails extends TmdbBaseDetails {
    title: string;
    release_date: string;
}

export interface TmdbTvSeasonStub {
  air_date: string | null;
  episode_count: number;
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
}

export interface TmdbTvDetails extends TmdbBaseDetails {
    name: string;
    first_air_date: string;
    number_of_seasons: number;
    number_of_episodes: number;
    seasons: TmdbTvSeasonStub[];
}

export type TmdbDetails = TmdbMovieDetails | TmdbTvDetails;

export interface TmdbEpisode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  vote_average: number;
  // Fix: Added season_number to match the TMDB API response and fix type errors in Player.tsx.
  season_number: number;
}

export interface TmdbSeasonDetails {
  episodes: TmdbEpisode[];
  name: string;
  season_number: number;
  _id: string;
  air_date: string;
  overview: string;
  id: number;
  poster_path: string | null;
}

export interface FeaturedItem {
  id: number;
  type: 'image' | 'video';
  title: string;
  description: string;
  mediaUrl: string; // URL for the image or video
}