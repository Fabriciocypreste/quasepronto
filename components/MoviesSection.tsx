

import React, { useState, useMemo } from 'react';
import { Movie } from '../types';
import MovieCard from './MovieCard';

interface MoviesSectionProps {
  title: string;
  movies: Movie[];
  myListIds: Set<string>;
  onPlayMovie: (movie: Movie) => void;
  onAddToList: (movie: Movie) => void;
  onRemoveFromList: (movie: Movie) => void;
  isSearch?: boolean;
}

type SortOption = 'latest' | 'alphabetical';

const MoviesSection: React.FC<MoviesSectionProps> = ({ title, movies, myListIds, onPlayMovie, onAddToList, onRemoveFromList, isSearch = false }) => {
  const [selectedGenre, setSelectedGenre] = useState<string>('Todos');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const uniqueGenres = useMemo(() => {
    const genres = new Set<string>();
    movies.forEach(movie => {
        const parts = movie.category.split(' - ');
        const genrePart = (parts.length > 1 ? parts[1] : parts[0]).trim();

        const excludedCategories = ['FILMES', 'SÉRIES', 'LANÇAMENTOS', 'CANAIS', 'DESTAQUES'];
        if (genrePart && !excludedCategories.includes(genrePart.toUpperCase())) {
             const individualGenres = genrePart.split(/\s*(?:E|&|\/|,)\s*/i);

             individualGenres.forEach(g => {
                const trimmedGenre = g.trim();
                if (trimmedGenre) {
                    const formattedGenre = trimmedGenre.charAt(0).toUpperCase() + trimmedGenre.slice(1).toLowerCase();
                    genres.add(formattedGenre);
                }
             });
        }
    });
    
    const sortedGenres = Array.from(genres).sort((a, b) => a.localeCompare(b));
    return ['Todos', ...sortedGenres];
  }, [movies]);


  const uniqueYears = useMemo(() => {
    const years = new Set(movies.map(m => m.year));
    return ['All', ...Array.from(years).sort((a: number, b: number) => b - a)] as (number | 'All')[];
  }, [movies]);


  const filteredAndSortedMovies = useMemo(() => {
    let processedMovies = [...movies];

    if (selectedGenre !== 'Todos') {
      // Filter movies where the category string includes the selected genre, case-insensitively.
      // This allows "Ação" to match "FILMES - AÇÃO".
      processedMovies = processedMovies.filter(m => 
        m.category.toLowerCase().includes(selectedGenre.toLowerCase())
      );
    }
    
    if (selectedYear !== 'All') {
      processedMovies = processedMovies.filter(m => m.year === selectedYear);
    }

    if (sortOption === 'alphabetical') {
        processedMovies.sort((a, b) => {
            const comparison = a.title.localeCompare(b.title);
            return sortOrder === 'asc' ? comparison : -comparison;
        });
    } else { // 'latest'
        processedMovies.sort((a, b) => b.year - a.year);
    }

    return processedMovies;
  }, [movies, selectedGenre, selectedYear, sortOption, sortOrder]);
  
  const handleSortByTitle = () => {
      if (sortOption === 'alphabetical') {
          setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
      } else {
          setSortOption('alphabetical');
          setSortOrder('asc');
      }
  }
  
  const FilterPill: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-5 py-2 text-sm font-bold rounded-full whitespace-nowrap transition-colors duration-200 ${isActive ? 'bg-teal-600 text-white' : 'bg-teal-800 text-white hover:bg-teal-700'}`}
    >
        {label}
    </button>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
       <div className="flex items-center space-x-3 mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-teal-500" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" /></svg>
            <h1 className="text-4xl font-black text-black dark:text-white">{title}</h1>
      </div>

      {!isSearch && (
        <div className="space-y-6 mb-10">
            {/* Genre Filters */}
            <div className="flex items-center space-x-3 overflow-x-auto scrollbar-hide">
                 {uniqueGenres.map(genre => (
                    <FilterPill
                        key={genre}
                        label={genre}
                        isActive={selectedGenre === genre}
                        onClick={() => setSelectedGenre(genre)}
                    />
                ))}
            </div>
            {/* Sort Filters */}
             <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-300">
                <span>Ordenar por:</span>
                <FilterPill label="Mais Recentes" isActive={sortOption === 'latest'} onClick={() => setSortOption('latest')} />
                 <select value={selectedYear} onChange={e => setSelectedYear(e.target.value === 'All' ? 'All' : Number(e.target.value))} className="bg-teal-800 text-white text-sm font-bold rounded-full px-5 py-2 border-none focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none">
                    <option value="All">Ano</option>
                    {uniqueYears.filter(y => y !== 'All').map(year => <option key={year} value={year}>{year}</option>)}
                </select>
                <button onClick={handleSortByTitle} className={`px-5 py-2 text-sm font-bold rounded-full flex items-center transition-colors duration-200 ${sortOption === 'alphabetical' ? 'bg-teal-600 text-white' : 'bg-teal-800 text-white hover:bg-teal-700'}`}>
                    A-Z 
                    {sortOption === 'alphabetical' && (sortOrder === 'asc' ? ' ▲' : ' ▼')}
                </button>
            </div>
        </div>
      )}

       {filteredAndSortedMovies.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-x-3 gap-y-6">
            {filteredAndSortedMovies.map(movie => (
              <MovieCard 
                  key={movie.id} 
                  movie={movie} 
                  isInMyList={myListIds.has(movie.id)}
                  onPlay={onPlayMovie}
                  onAddToList={onAddToList}
                  onRemoveFromList={onRemoveFromList}
                />
            ))}
          </div>
       ) : (
        <div className="text-center py-20">
            <h2 className="text-2xl text-gray-500 dark:text-gray-400">Nenhum resultado encontrado.</h2>
            <p className="text-gray-600 dark:text-gray-500 mt-2">Tente ajustar seus filtros ou termo de busca.</p>
        </div>
       )}
    </div>
  );
};

export default MoviesSection;
