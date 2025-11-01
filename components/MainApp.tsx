import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchAndParseMovies, parseCustomChannelList, fetchAndParseChannels } from '../services/iptvService';
import { Movie, Category, MyListItem, TmdbDetails, TmdbSeasonDetails, FeaturedItem, Profile } from '../types';
import { searchContent, getContentDetails, getTvSeasonDetails } from '../services/tmdbService';
import { User } from '@supabase/supabase-js';
import LoadingSpinner from './LoadingSpinner';
import Player from './Player';
import Hero from './Hero';
import Navbar from './Navbar';
import CategoryCarousel from './CategoryCarousel';
import DetailsPage from './InfoPanel';
import MyListSection from './MyListSection';
import MoviesSection from './MoviesSection';
import TrailerModal from './TrailerModal';
import AdminPage from './AdminPage';
import EPGPage from './EPGPage';
import Footer from './Footer';
import BottomNav from './BottomNav';
import ScrollToTopButton from './ScrollToTopButton';

const MY_LIST_STORAGE_KEY = 'reactflix-my-list-v2';
const THEME_STORAGE_KEY = 'reactflix-theme';

// Static data for the hero slideshow with valid YouTube video IDs
const featuredContent: FeaturedItem[] = [
  {
    id: 101,
    type: 'video',
    title: 'King & Conqueror',
    description: "'Game of Thrones' meets 'Succession' in this sweeping historical drama that sees allies become enemies in a fight for the English crown.",
    mediaUrl: 'U2Qp5pL3ovA', // Using Dune 2 trailer as placeholder
  },
  {
    id: 102,
    type: 'video',
    title: 'Round 6',
    description: 'Centenas de jogadores falidos aceitam um estranho convite para um jogo de sobrevivência. Um prêmio milionário aguarda, mas as apostas são altas e mortais.',
    mediaUrl: 'oqxAJKy0ii4',
  },
  {
    id: 103,
    type: 'video',
    title: 'La Casa de Papel',
    description: 'Oito ladrões se trancam na Casa da Moeda da Espanha com reféns como parte de um plano ambicioso que envolve imprimir bilhões de euros.',
    mediaUrl: '_InqQJRqGW4',
  },
];


type View = 'home' | 'movies' | 'tvshows' | 'myList' | 'admin' | 'channels';
type Theme = 'light' | 'dark';

interface MainAppProps {
  user: User;
  onSignOut: () => void;
}

const MainApp: React.FC<MainAppProps> = ({ user, onSignOut }) => {
  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [allChannels, setAllChannels] = useState<Movie[]>([]);
  const [myList, setMyList] = useState<MyListItem[]>(() => {
    try {
      const savedList = localStorage.getItem(MY_LIST_STORAGE_KEY);
      return savedList ? JSON.parse(savedList) : [];
    } catch (error) {
      console.error("Could not parse My List from localStorage", error);
      return [];
    }
  });
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [playingMovie, setPlayingMovie] = useState<Movie | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<View>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  const [showTrailerModal, setShowTrailerModal] = useState<boolean>(false);
  const [trailerMovie, setTrailerMovie] = useState<Movie | null>(null);

  const [featuredDetails, setFeaturedDetails] = useState<( { tmdbData: TmdbDetails, seasonData: TmdbSeasonDetails | null } | null )[]>([]);

  // --- THEME LOGIC ---
  const [theme, setTheme] = useState<Theme>('dark'); // Force dark theme for this layout

  useEffect(() => {
    document.documentElement.classList.add('dark'); // Always dark
  }, []);

  const toggleTheme = () => {
    // Theme toggle disabled for this specific design
  };
  // --- END THEME LOGIC ---

  const mockProfile: Profile = {
    id: user.id,
    name: user.user_metadata.name || 'Fabricio',
    avatarUrl: 'https://occ-0-3413-1490.1.nflxso.net/dnm/api/v6/vN7bi_My87NPKvsBoibU618AKog/AAAABfjwXqIYd3kSIocL-MlLnD-eSA9LCi7SjCo_Qw23VdqeYcI2sp8FLY-DEiUSAlxLV_92BTzaSFmdFlMLiEhlzU2P_m2t-JU.png?r=fdd',
  };


  useEffect(() => {
    try {
      localStorage.setItem(MY_LIST_STORAGE_KEY, JSON.stringify(myList));
    } catch (error)
      {
      console.error("Could not save My List to localStorage", error);
    }
  }, [myList]);

  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const fetchedChannels = await fetchAndParseChannels();
      setAllChannels(fetchedChannels);

      const fetchedContent = await fetchAndParseMovies();
      
      const movies = fetchedContent.map(movie => ({
        ...movie,
        year: 2024 - Math.floor(parseInt(movie.id, 10) % 10) // More realistic year
      }));

      setAllMovies(movies);

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);
  
  // Fetch details for hero content
  useEffect(() => {
    const fetchFeaturedDetails = async () => {
        const detailsPromises = featuredContent.map(async (item) => {
            try {
                const searchResult = await searchContent(item.title);
                if (searchResult) {
                    const tmdbData = await getContentDetails(searchResult.id, searchResult.media_type);
                    let seasonData = null;
                    if (tmdbData && 'number_of_seasons' in tmdbData && tmdbData.number_of_seasons > 0) {
                        seasonData = await getTvSeasonDetails(tmdbData.id, 1);
                    }
                    return { tmdbData, seasonData };
                }
                return null;
            } catch (error) {
                console.error(`Failed to fetch details for ${item.title}`, error);
                return null;
            }
        });
        const resolvedDetails = await Promise.all(detailsPromises);
        setFeaturedDetails(resolvedDetails);
    };
    fetchFeaturedDetails();
}, []);
  
  useEffect(() => {
    if (allMovies.length > 0) {
        const recommendedMovies = [...allMovies]
            .sort(() => 0.5 - Math.random())
            .slice(0, 20); 
        
        const recommendedCategory: Category = {
            title: 'Recomendado para Você',
            movies: recommendedMovies,
        };

        const categoryMap = new Map<string, Movie[]>();
        allMovies.forEach((movie) => {
          const categoryMovies = categoryMap.get(movie.category) || [];
          categoryMovies.push(movie);
          categoryMap.set(movie.category, categoryMovies);
        });

        const groupedCategories: Category[] = Array.from(categoryMap.entries()).map(([title, movies]) => ({
          title,
          movies,
        }));
        
        setCategories([recommendedCategory, ...groupedCategories]);
    }
  }, [allMovies]);

  const handleAddToMyList = useCallback((movie: Movie) => {
    if (!myList.some(item => item.movie.id === movie.id)) {
      setMyList(prevList => [...prevList, { movie, addedAt: Date.now() }]);
    }
  }, [myList]);

  const handleRemoveFromMyList = useCallback((movie: Movie) => {
    setMyList(prevList => prevList.filter(item => item.movie.id !== movie.id));
  }, []);

  const myListIds = useMemo(() => new Set(myList.map(item => item.movie.id)), [myList]);
  
  const searchResults = useMemo(() => {
    if (!searchTerm) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    const allContent = [...allMovies, ...allChannels];
    return allContent.filter(item => 
      item.title.toLowerCase().includes(lowercasedTerm) || 
      item.category.toLowerCase().includes(lowercasedTerm)
    );
  }, [searchTerm, allMovies, allChannels]);
  
  const tvShowCategoryPrefixes = useMemo(() => ['SÉRIE', 'SERIES'], []);
  const moviesOnly = useMemo(() => 
    allMovies.filter(m => !tvShowCategoryPrefixes.some(prefix => m.category.toUpperCase().startsWith(prefix))), 
  [allMovies, tvShowCategoryPrefixes]);

  const tvShowsOnly = useMemo(() => 
    allMovies.filter(m => tvShowCategoryPrefixes.some(prefix => m.category.toUpperCase().startsWith(prefix))), 
  [allMovies, tvShowCategoryPrefixes]);

  const handleSetView = (newView: View) => {
    setView(newView);
    setSearchTerm('');
    setIsSearchVisible(false);
    window.scrollTo(0,0);
  }

  const handleSearchToggle = () => {
    setIsSearchVisible(prev => !prev);
    if(searchTerm) setSearchTerm('');
  };

  const handlePlayMovie = (movie: Movie) => {
    setSelectedMovie(null);
    setPlayingMovie(movie);
  }
  
  const handlePlayEpisode = useCallback((seriesTitle: string, seasonNumber: number, episodeNumber: number) => {
    const cleanStr = (str: string) => str.replace(/[:'()]/g, "").replace(/\s+/g, ' ').trim().toLowerCase();
    
    const cleanedSeriesTitle = cleanStr(seriesTitle);
    
    const foundMovie = allMovies.find(movie => {
        const cleanedMovieTitle = cleanStr(movie.title);
        const pattern = new RegExp(
            `${cleanedSeriesTitle}.*s0?${seasonNumber}e0?${episodeNumber}`, 
            'i'
        );
        return pattern.test(cleanedMovieTitle);
    });

    if (foundMovie) {
        handlePlayMovie(foundMovie);
    } else {
        console.warn(`Could not find a stream for ${seriesTitle} S${seasonNumber}E${episodeNumber}.`);
        if (selectedMovie) handlePlayMovie(selectedMovie);
    }
  }, [allMovies, selectedMovie]);


  const handleBackFromPlayer = () => {
    setPlayingMovie(null);
  };
  
  const handleShowInfo = (movie: Movie) => {
    setSelectedMovie(movie);
  }

  const handleCloseInfo = () => {
    setSelectedMovie(null);
  }
  
  const handleShowTrailer = (movie: Movie) => {
    setTrailerMovie(movie);
    setShowTrailerModal(true);
  };

  const handleShowInfoFromHero = useCallback((item: Movie) => {
    setSelectedMovie(item);
  }, []);

  const handleCloseTrailer = () => {
    setShowTrailerModal(false);
    setTrailerMovie(null);
  };
  
  const handleImportChannels = (channelListText: string): boolean => {
    try {
      const newChannels = parseCustomChannelList(channelListText);
      if (newChannels.length > 0) {
        setAllChannels(newChannels);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to parse custom channel list", error);
      return false;
    }
  };

  const renderViewContent = () => {
    if (isSearchVisible || searchTerm) {
      return (
        <div className="p-4 sm:p-6 lg:p-8 pt-32 md:pt-48">
          <input
            type="text"
            placeholder="Busque por títulos, pessoas, gêneros"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent border-b-2 border-gray-400 dark:border-gray-500 text-black dark:text-white text-3xl py-2 focus:outline-none focus:border-yellow-400 transition-colors"
            autoFocus
          />
          {searchTerm && <div className="mt-8">
            <MoviesSection 
              title={`Resultados para "${searchTerm}"`}
              movies={searchResults}
              myListIds={myListIds}
              onPlayMovie={handleShowInfo}
              onAddToList={handleAddToMyList}
              onRemoveFromList={handleRemoveFromMyList}
              isSearch
            />
          </div>}
        </div>
      );
    }
    
    switch(view) {
        case 'home':
            return (
              <>
                <Hero 
                    featuredItems={featuredContent}
                    onShowInfo={handleShowInfo}
                    onPlay={handlePlayMovie}
                />
                <div className="px-2 sm:px-4 lg:px-6 space-y-10 relative z-10">
                    <div className="-mt-16">
                      <CategoryCarousel 
                        category={{ title: 'Canais Ao Vivo em Destaque', movies: allChannels.slice(0, 15) }}
                        myListIds={myListIds}
                        onPlayMovie={handlePlayMovie}
                        onAddToList={handleAddToMyList}
                        onRemoveFromList={handleRemoveFromMyList}
                      />
                    </div>
                     {categories.map(category => (
                        category.movies.length > 0 && (
                            <CategoryCarousel 
                                key={category.title}
                                category={category} 
                                myListIds={myListIds}
                                onPlayMovie={handleShowInfo}
                                onAddToList={handleAddToMyList}
                                onRemoveFromList={handleRemoveFromMyList}
                            />
                        )
                     ))}
                  </div>
              </>
            );
        case 'movies':
            return <div className="pt-32 md:pt-48"><MoviesSection 
                title={"Filmes"}
                movies={moviesOnly}
                myListIds={myListIds}
                onPlayMovie={handleShowInfo}
                onAddToList={handleAddToMyList}
                // FIX: Corrected typo from `handleRemoveFromList` to `handleRemoveFromMyList`
                onRemoveFromList={handleRemoveFromMyList}
            /></div>;
        case 'tvshows':
             return <div className="pt-32 md:pt-48"><MoviesSection 
                title={"Séries"}
                movies={tvShowsOnly}
                myListIds={myListIds}
                onPlayMovie={handleShowInfo}
                onAddToList={handleAddToMyList}
                onRemoveFromList={handleRemoveFromMyList}
            /></div>;
        case 'channels':
            return <div className="pt-28"><EPGPage channels={allChannels} allContent={allMovies} onPlayChannel={handlePlayMovie} /></div>;
        case 'myList':
            return <div className="pt-32 md:pt-48"><MyListSection
                myList={myList}
                myListIds={myListIds}
                onPlayMovie={handleShowInfo}
                onAddToList={handleAddToMyList}
                onRemoveFromList={handleRemoveFromMyList}
            /></div>;
        case 'admin':
            return <div className="pt-32 md:pt-48"><AdminPage onImportChannels={handleImportChannels} /></div>;
        default:
            return null;
    }
  }

  if (loading && allMovies.length === 0) {
    return <div className="bg-[#0F172A] min-h-screen"><LoadingSpinner /></div>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F172A] text-white p-4 text-center">
        <h1 className="text-3xl text-yellow-400 font-bold mb-4">Oops! Algo deu errado.</h1>
        <p className="text-lg mb-6">{error}</p>
        <button 
          onClick={loadContent}
          className="px-6 py-2 bg-yellow-400 text-black font-semibold rounded-md hover:bg-yellow-500 transition-colors"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  if (playingMovie) {
    return (
      <Player 
        movie={playingMovie} 
        allMovies={allMovies}
        onBack={handleBackFromPlayer}
        onPlayAnotherMovie={setPlayingMovie}
      />
    );
  }
  
  if (selectedMovie) {
      return (
        <DetailsPage
          movie={selectedMovie}
          onClose={handleCloseInfo}
          onPlayMovie={handlePlayMovie}
          onPlayEpisode={handlePlayEpisode}
          allMovies={allMovies}
          myListIds={myListIds}
          isInMyList={myListIds.has(selectedMovie.id)}
          onAddToList={handleAddToMyList}
          onRemoveFromList={handleRemoveFromMyList}
        />
      )
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-gray-300">
      <Navbar 
        currentView={view}
        onSetView={handleSetView}
        onSearchTermChange={setSearchTerm}
        onSignOut={onSignOut}
        profile={mockProfile}
      />
      <main className="w-full pb-20 md:pb-0">
        {renderViewContent()}
      </main>
      
      {showTrailerModal && trailerMovie && (
        <TrailerModal 
            movieTitle={trailerMovie.title}
            onClose={handleCloseTrailer}
        />
      )}
      <BottomNav 
        currentView={view}
        onSetView={handleSetView}
        onSearch={handleSearchToggle}
      />
      <ScrollToTopButton />
      <Footer />
    </div>
  );
};

export default MainApp;