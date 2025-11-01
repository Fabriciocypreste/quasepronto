import React, { useEffect, useState, useMemo } from 'react';
import { Movie, TmdbDetails, TmdbSeasonDetails, TmdbTvDetails, Category, TmdbEpisode } from '../types';
import { getTvSeasonDetails, IMAGE_BASE_URL, searchContent, getContentDetails } from '../services/tmdbService';
import LoadingSpinner from './LoadingSpinner';
import CategoryCarousel from './CategoryCarousel';
import Footer from './Footer';
import { HeartIcon as HeartIconOutline, XMarkIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid, PlayIcon } from '@heroicons/react/24/solid';

interface DetailsPageProps {
  movie: Movie;
  onClose: () => void;
  onPlayMovie: (movie: Movie) => void;
  onPlayEpisode: (seriesTitle: string, seasonNumber: number, episodeNumber: number) => void;
  allMovies: Movie[];
  myListIds: Set<string>;
  isInMyList: boolean;
  onAddToList: (movie: Movie) => void;
  onRemoveFromList: (movie: Movie) => void;
}

const DetailsPage: React.FC<DetailsPageProps> = ({ movie, onClose, onPlayMovie, onPlayEpisode, allMovies, isInMyList, onAddToList, onRemoveFromList, myListIds }) => {
  const [tmdbData, setTmdbData] = useState<TmdbDetails | null>(null);
  const [seasonDetails, setSeasonDetails] = useState<TmdbSeasonDetails | null>(null);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState(1);
  const [isFetchingDetails, setIsFetchingDetails] = useState(true);
  const [isFetchingSeason, setIsFetchingSeason] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);

    const fetchDetails = async () => {
      if (!movie) return;
      setIsFetchingDetails(true);
      setError(null);
      setTmdbData(null);
      setSeasonDetails(null);
      try {
        const titleToSearch = movie.title.replace(/\s*S\d+E\d+/i, '').trim();
        const searchResult = await searchContent(titleToSearch);
        if (searchResult) {
          const details = await getContentDetails(searchResult.id, searchResult.media_type);
          setTmdbData(details);
          if (searchResult.media_type === 'tv' && 'seasons' in details) {
            const firstSeasonWithEpisodes = details.seasons.find(s => s.season_number > 0 && s.episode_count > 0 && s.name.toLowerCase() !== 'specials');
            const initialSeasonNumber = firstSeasonWithEpisodes ? firstSeasonWithEpisodes.season_number : 1;
            setSelectedSeasonNumber(initialSeasonNumber);
            
            setIsFetchingSeason(true);
            const season = await getTvSeasonDetails(searchResult.id, initialSeasonNumber);
            setSeasonDetails(season);
            setIsFetchingSeason(false);
          }
        } else {
          // Fallback to basic movie info if TMDB search fails
          setTmdbData({
              id: parseInt(movie.id),
              title: movie.title,
              release_date: `${movie.year}-01-01`,
              overview: "Sinopse não disponível.",
              backdrop_path: null,
              poster_path: null,
              vote_average: 0,
              genres: [{id: 0, name: movie.category}]
          } as any)
        }
      } catch (err) {
        console.error("Failed to fetch details:", err);
        setError("Ocorreu um erro ao buscar os detalhes.");
      } finally {
        setIsFetchingDetails(false);
      }
    };
    fetchDetails();
  }, [movie]);

  const handleSeasonChange = async (seasonNumber: number) => {
    if (!tmdbData || !('seasons' in tmdbData) || seasonNumber === selectedSeasonNumber) return;
    setSelectedSeasonNumber(seasonNumber);
    setIsFetchingSeason(true);
    setSeasonDetails(null);
    try {
      const season = await getTvSeasonDetails(tmdbData.id, seasonNumber);
      setSeasonDetails(season);
    } catch (err) {
      console.error(`Failed to fetch season ${seasonNumber}:`, err);
    } finally {
      setIsFetchingSeason(false);
    }
  };

  const isSeries = useMemo(() => tmdbData && 'seasons' in tmdbData, [tmdbData]);
  
  const relatedMoviesCategory = useMemo<Category>(() => {
    const related = allMovies.filter(m => m.category === movie.category && m.id !== movie.id).slice(0, 20);
    return {
        title: "Você também pode gostar",
        movies: related
    };
  }, [allMovies, movie]);

  if (isFetchingDetails) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#0F172A]">
        <LoadingSpinner />
      </div>
    );
  }

  const title = tmdbData ? ('title' in tmdbData ? tmdbData.title : tmdbData.name) : movie.title;
  const backdropUrl = tmdbData?.backdrop_path ? `${IMAGE_BASE_URL}original${tmdbData.backdrop_path}` : movie.logoUrl;
  const year = tmdbData && ('release_date' in tmdbData || 'first_air_date' in tmdbData)
    ? new Date('release_date' in tmdbData ? tmdbData.release_date : tmdbData.first_air_date).getFullYear()
    : movie.year;
  const overview = tmdbData?.overview || "Sinopse não disponível.";
  const firstEpisode = isSeries && seasonDetails?.episodes?.[0];

  return (
    <div className="bg-[#0F172A] text-gray-300 animate-fade-in">
        <button onClick={onClose} className="fixed top-4 right-4 z-50 text-white bg-black/50 p-2 rounded-full hover:bg-white/20 transition-colors" aria-label="Close">
            <XMarkIcon className="h-6 w-6" />
        </button>

        {/* Hero Section */}
        <div className="relative min-h-[80vh] flex flex-col justify-end">
            <div className="absolute inset-0">
                <img src={backdropUrl} alt={title} className="w-full h-full object-cover opacity-25" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/70 to-transparent"></div>
            </div>

            <div className="relative z-10 p-4 sm:p-6 lg:p-12 text-white">
                <h1 className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-lg">{title}</h1>
                <div className="flex items-center flex-wrap gap-x-4 text-sm text-gray-400 mt-4">
                    <span>{year}</span>
                    <span className="text-gray-600">&bull;</span>
                    {tmdbData?.genres?.slice(0, 2).map(g => g.name).join(', ')}
                    {isSeries && <><span className="text-gray-600">&bull;</span><span>{(tmdbData as TmdbTvDetails).number_of_seasons} Temporadas</span></>}
                </div>
                <p className="mt-4 max-w-2xl text-base text-gray-300 line-clamp-3">{overview}</p>
                
                <div className="flex items-center space-x-4 mt-6">
                    {!isSeries && (
                        <button onClick={() => onPlayMovie(movie)} className="flex items-center space-x-2 px-6 py-3 bg-yellow-400 text-black font-bold rounded-md hover:bg-yellow-300 transition-transform hover:scale-105">
                            <PlayIcon className="w-6 h-6"/>
                            <span>Assistir</span>
                        </button>
                    )}
                    <button 
                      onClick={() => isInMyList ? onRemoveFromList(movie) : onAddToList(movie)} 
                      className="flex items-center space-x-2 text-lg font-semibold group"
                    >
                        {isInMyList ? <HeartIconSolid className="w-8 h-8 text-yellow-400"/> : <HeartIconOutline className="w-8 h-8 group-hover:text-yellow-400 transition-colors"/>}
                        <span>{isInMyList ? 'Na sua lista' : 'Adicionar aos favoritos'}</span>
                    </button>
                </div>
            </div>
            
            {firstEpisode && (
              <div className="relative z-10 p-4 sm:p-6 lg:p-12">
                  <div className="flex items-center bg-black/30 backdrop-blur-sm p-4 rounded-lg max-w-3xl">
                      {firstEpisode.still_path && (
                        <img 
                            src={`${IMAGE_BASE_URL}w300${firstEpisode.still_path}`}
                            alt={firstEpisode.name}
                            className="w-40 md:w-48 rounded-md hidden sm:block aspect-video object-cover"
                        />
                      )}
                      <div className="sm:ml-6 flex-grow">
                          <div className="flex items-start sm:items-center justify-between">
                              <div className="flex-grow">
                                <p className="text-yellow-400 font-bold text-sm">Comece aqui</p>
                                <h3 className="text-xl md:text-2xl font-bold line-clamp-1">Episódio {firstEpisode.episode_number}</h3>
                                <p className="text-sm mt-1 text-gray-300 line-clamp-2">{firstEpisode.name}</p>
                              </div>
                               <button 
                                  onClick={() => onPlayEpisode(title, firstEpisode.season_number, firstEpisode.episode_number)}
                                  className="w-16 h-16 bg-yellow-400 text-black rounded-full flex items-center justify-center flex-shrink-0 hover:bg-yellow-300 transition-all ml-4 hover:scale-110"
                                  aria-label="Play first episode"
                                >
                                    <PlayIcon className="w-9 h-9" />
                               </button>
                          </div>
                      </div>
                  </div>
              </div>
            )}
        </div>

        {/* Episodes Section */}
        {isSeries && tmdbData && 'seasons' in tmdbData && (
          <div className="p-4 sm:p-6 lg:p-12">
              <div className="flex items-center space-x-2 sm:space-x-4 border-b border-gray-800 mb-6 overflow-x-auto scrollbar-hide">
                  {(tmdbData as TmdbTvDetails).seasons
                    .filter(s => s.episode_count > 0 && s.name.toLowerCase() !== 'specials')
                    .sort((a, b) => a.season_number - b.season_number)
                    .map(season => (
                      <button
                          key={season.id}
                          onClick={() => handleSeasonChange(season.season_number)}
                          className={`py-3 px-2 sm:px-4 text-base sm:text-lg font-semibold transition-colors whitespace-nowrap ${selectedSeasonNumber === season.season_number ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-white'}`}
                      >
                          {`Temporada ${season.season_number}`}
                      </button>
                  ))}
              </div>
              
              {isFetchingSeason ? (
                  <div className="flex justify-center items-center h-48"><LoadingSpinner /></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {seasonDetails?.episodes.map(ep => (
                        <div key={ep.id} onClick={() => onPlayEpisode(title, ep.season_number, ep.episode_number)} className="flex items-start space-x-4 p-3 rounded-lg cursor-pointer group hover:bg-gray-800/50 transition-colors">
                           <div className="w-10 text-xl font-bold text-gray-500 text-right flex-shrink-0">{ep.episode_number}</div>
                           <div className="w-32 sm:w-40 flex-shrink-0 relative">
                               <img
                                 src={ep.still_path ? `${IMAGE_BASE_URL}w500${ep.still_path}` : backdropUrl}
                                 alt={ep.name}
                                 className="w-full aspect-video object-cover rounded-md"
                               />
                               <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <PlayIcon className="w-8 h-8 text-white"/>
                               </div>
                           </div>
                           <div className="flex-grow">
                               <h4 className="font-bold text-white line-clamp-1">{ep.name}</h4>
                               <p className="text-sm text-gray-400 mt-1 line-clamp-2 sm:line-clamp-3">{ep.overview}</p>
                           </div>
                        </div>
                    ))}
                </div>
              )}
          </div>
        )}
        
        {/* Related Content */}
        <div className="p-4 sm:p-6 lg:p-12">
            <CategoryCarousel
                category={relatedMoviesCategory}
                myListIds={myListIds}
                onPlayMovie={onPlayMovie} // Let's make this open the details page too for consistency
                onAddToList={onAddToList}
                onRemoveFromList={onRemoveFromList}
            />
        </div>
        <Footer />
    </div>
  );
};

export default DetailsPage;
