import React, { useState, useEffect, useCallback } from 'react';
import { Movie, FeaturedItem } from '../types';
import { IMAGE_BASE_URL, searchContent, getContentDetails } from '../services/tmdbService';

interface HeroProps {
  featuredItems: FeaturedItem[];
  onShowInfo: (item: Movie) => void;
  onPlay: (item: Movie) => void;
}

const Hero: React.FC<HeroProps> = ({ featuredItems, onShowInfo, onPlay }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [backdropUrl, setBackdropUrl] = useState('');

  const currentItem = featuredItems[currentIndex];

  const fetchBackdrop = useCallback(async () => {
    if (!currentItem) return;
    try {
      const searchResult = await searchContent(currentItem.title);
      if (searchResult && searchResult.backdrop_path) {
        const details = await getContentDetails(searchResult.id, searchResult.media_type);
        if (details.backdrop_path) {
            setBackdropUrl(`${IMAGE_BASE_URL}original${details.backdrop_path}`);
            return;
        }
      }
    } catch (error) {
      console.error("Failed to fetch backdrop for hero", error);
    }
    // Fallback image
    setBackdropUrl(`https://picsum.photos/seed/${currentItem.id}/1920/1080`);
  }, [currentItem]);

  useEffect(() => {
    fetchBackdrop();
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % featuredItems.length);
    }, 7000); // Change slide every 7 seconds
    return () => clearInterval(timer);
  }, [currentIndex, featuredItems.length, fetchBackdrop]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const heroMovieObject: Movie = {
    id: `hero-${currentItem.id}`,
    title: currentItem.title,
    category: 'Featured',
    logoUrl: backdropUrl,
    streamUrl: '',
    year: new Date().getFullYear(),
  };

  return (
    <div className="relative w-full h-[85vh] text-white overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        {featuredItems.map((item, index) => (
            <div key={item.id} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}>
                <img src={index === currentIndex ? backdropUrl : ''} alt={item.title} className="w-full h-full object-cover" />
            </div>
        ))}
      </div>
      
      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/60 to-transparent pointer-events-none w-3/4"></div>
      
      {/* Content */}
      <div className="relative z-10 w-full h-full flex flex-col justify-end p-4 sm:p-6 lg:p-12">
        <div className="max-w-xl space-y-4 mb-16">
            <p className="text-lg font-bold text-gray-300">BATALHA PELO TRONO</p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-lg">{currentItem.title}</h1>
            <p className="text-base text-gray-200 line-clamp-3 text-justify">{currentItem.description}</p>
            <div className="flex items-center space-x-4 pt-4">
                <button 
                    onClick={() => onPlay(heroMovieObject)}
                    className="flex items-center justify-center px-6 py-3 bg-yellow-400 text-black font-bold text-lg rounded-md hover:bg-yellow-300 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                    Assistir
                </button>
                <button 
                    onClick={() => onShowInfo(heroMovieObject)}
                    className="flex items-center justify-center px-6 py-3 bg-gray-700/50 text-white font-bold text-lg rounded-md hover:bg-gray-700/80 transition-all duration-300 backdrop-blur-sm"
                >
                    Mais Episódios
                </button>
                 <button className="w-12 h-12 flex items-center justify-center border-2 border-gray-400 rounded-full text-gray-300 hover:border-white hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                </button>
            </div>
        </div>
        {/* Carousel Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
            {featuredItems.map((_, index) => (
                <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`h-1 rounded-full transition-all duration-300 ${index === currentIndex ? 'bg-white w-8' : 'bg-gray-500 w-4'}`}
                />
            ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;