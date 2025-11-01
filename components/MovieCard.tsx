import React from 'react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onPlay: (movie: Movie) => void;
  isInMyList: boolean;
  onAddToList: (movie: Movie) => void;
  onRemoveFromList: (movie: Movie) => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onPlay, isInMyList, onAddToList, onRemoveFromList }) => {
  
  const handleMyListClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(isInMyList) {
        onRemoveFromList(movie);
    } else {
        onAddToList(movie);
    }
  }

  const genre = movie.category.split(' - ').pop();
  const isLive = movie.category.toUpperCase().includes('CANAIS');

  return (
    <div
      onClick={() => onPlay(movie)}
      className="w-full cursor-pointer group"
    >
      <div className="relative rounded-lg overflow-hidden shadow-lg aspect-[16/9] bg-gray-900">
        <img
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
          src={movie.logoUrl}
          alt={movie.title}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null; 
            target.src = `https://picsum.photos/seed/${movie.id}/400/225`;
          }}
        />
        {isLive && (
             <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-sm flex items-center">
                <div className="w-2 h-2 bg-white rounded-full mr-1.5"></div>
                AO VIVO
            </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="absolute inset-0 p-3 flex flex-col justify-end text-white">
           <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                <h3 className="text-lg font-bold truncate">{movie.title}</h3>
                <p className="text-sm text-gray-400">{genre}</p>
                <div className="flex items-center justify-between mt-3">
                     <button
                        className="w-10 h-10 flex items-center justify-center bg-white/20 rounded-full hover:bg-yellow-400 hover:text-black transition-colors"
                        aria-label="Assistir"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                    </button>
                    <button
                        onClick={handleMyListClick}
                        className="w-10 h-10 flex items-center justify-center bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                        aria-label="Adicionar à Minha Lista"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    </button>
                </div>
           </div>
           <div className="opacity-100 group-hover:opacity-0 transition-opacity duration-300">
             <h3 className="font-bold truncate text-base">{movie.title}</h3>
             <p className="text-sm text-gray-400">{genre}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
