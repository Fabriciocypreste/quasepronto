import React, { useState, useMemo } from 'react';
import { Movie, MyListItem } from '../types';
import MovieCard from './MovieCard';

interface MyListSectionProps {
  myList: MyListItem[];
  myListIds: Set<string>;
  onPlayMovie: (movie: Movie) => void;
  onAddToList: (movie: Movie) => void;
  onRemoveFromList: (movie: Movie) => void;
}

type SortOption = 'dateAdded' | 'alphabetical' | 'year';

const MyListSection: React.FC<MyListSectionProps> = ({ myList, myListIds, onPlayMovie, onAddToList, onRemoveFromList }) => {
  const [sortOption, setSortOption] = useState<SortOption>('dateAdded');

  const sortedList = useMemo(() => {
    const listCopy = [...myList];
    switch (sortOption) {
      case 'alphabetical':
        return listCopy.sort((a, b) => a.movie.title.localeCompare(b.movie.title));
      case 'year':
        return listCopy.sort((a, b) => b.movie.year - a.movie.year);
      case 'dateAdded':
      default:
        return listCopy.sort((a, b) => b.addedAt - a.addedAt);
    }
  }, [myList, sortOption]);
  
  const SortButton: React.FC<{ option: SortOption, label: string }> = ({ option, label }) => (
    <button
        onClick={() => setSortOption(option)}
        className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${sortOption === option ? 'bg-teal-600 text-white' : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
    >
        {label}
    </button>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h1 className="text-3xl font-bold text-black dark:text-white mb-4 md:mb-0">Minha Lista</h1>
        <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">Ordenar por:</span>
            <SortButton option="dateAdded" label="Adicionado Recentemente"/>
            <SortButton option="alphabetical" label="A-Z"/>
            <SortButton option="year" label="Ano"/>
        </div>
      </div>
       {sortedList.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-3">
            {sortedList.map(item => (
              <MovieCard 
                  key={item.movie.id} 
                  movie={item.movie} 
                  isInMyList={myListIds.has(item.movie.id)}
                  onPlay={onPlayMovie}
                  onAddToList={onAddToList}
                  onRemoveFromList={onRemoveFromList}
                />
            ))}
          </div>
       ) : (
        <div className="text-center py-20">
            <h2 className="text-2xl text-gray-500 dark:text-gray-400">Sua lista está vazia.</h2>
            <p className="text-gray-600 dark:text-gray-500 mt-2">Adicione filmes e séries para assisti-los mais tarde.</p>
        </div>
       )}
    </div>
  );
};

export default MyListSection;