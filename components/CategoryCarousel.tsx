import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Category, Movie } from '../types';
import MovieCard from './MovieCard';

interface CategoryCarouselProps {
  category: Category;
  myListIds: Set<string>;
  onPlayMovie: (movie: Movie) => void;
  onAddToList: (movie: Movie) => void;
  onRemoveFromList: (movie: Movie) => void;
}

const CategoryCarousel: React.FC<CategoryCarouselProps> = ({ category, myListIds, onPlayMovie, onAddToList, onRemoveFromList }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({
    canScrollLeft: false,
    canScrollRight: false,
    isOverflowing: false,
  });

  const checkScrollability = useCallback(() => {
    const el = scrollContainerRef.current;
    if (el) {
      const isOverflowing = el.scrollWidth > el.clientWidth;
      const canScrollLeft = el.scrollLeft > 5; 
      const canScrollRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 5;
      
      if (
        scrollState.isOverflowing !== isOverflowing ||
        scrollState.canScrollLeft !== canScrollLeft ||
        scrollState.canScrollRight !== canScrollRight
      ) {
         setScrollState({ isOverflowing, canScrollLeft, canScrollRight });
      }
    }
  }, [scrollState]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    checkScrollability();
    
    scrollContainer.addEventListener('scroll', checkScrollability, { passive: true });
    
    const resizeObserver = new ResizeObserver(checkScrollability);
    resizeObserver.observe(scrollContainer);
    
    return () => {
      scrollContainer.removeEventListener('scroll', checkScrollability);
      resizeObserver.unobserve(scrollContainer);
    };
  }, [checkScrollability, category.movies]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };
  
  const displayedMovies = category.movies;

  return (
    <section>
      <div className="flex items-center mb-3">
        <h2 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors cursor-pointer">{category.title}</h2>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
      </div>
      <div className="relative group">
        
        <button
            onClick={() => handleScroll('left')}
            aria-label="Rolar para a esquerda"
            className={`absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-24 bg-black/60 rounded-md items-center justify-center text-white hover:bg-black/80 transition-all duration-300
            ${scrollState.canScrollLeft ? 'flex' : 'hidden'} opacity-0 group-hover:opacity-100`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>

        <div ref={scrollContainerRef} className="flex space-x-3 overflow-x-auto scrollbar-hide py-2 -mx-2 px-2">
          {displayedMovies.map((movie) => (
            <div key={movie.id} className="flex-shrink-0 w-40 sm:w-48 md:w-56 lg:w-64">
                <MovieCard 
                  movie={movie} 
                  isInMyList={myListIds.has(movie.id)}
                  onPlay={onPlayMovie}
                  onAddToList={onAddToList}
                  onRemoveFromList={onRemoveFromList}
                />
            </div>
          ))}
        </div>

        <button
            onClick={() => handleScroll('right')}
            aria-label="Rolar para a direita"
            className={`absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-24 bg-black/60 rounded-md items-center justify-center text-white hover:bg-black/80 transition-all duration-300
            ${scrollState.canScrollRight ? 'flex' : 'hidden'} opacity-0 group-hover:opacity-100`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>

      </div>
    </section>
  );
};

export default CategoryCarousel;
