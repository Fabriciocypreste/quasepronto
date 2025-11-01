import React, { useState, useEffect } from 'react';
import { Profile } from '../types';

type View = 'home' | 'movies' | 'tvshows' | 'myList' | 'admin' | 'channels';

interface NavbarProps {
  currentView: View;
  onSetView: (view: View) => void;
  onSearchTermChange: (term: string) => void;
  onSignOut: () => void;
  profile: Profile;
}

const NavLink: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-2 text-base font-medium transition-colors duration-200 ${
      isActive ? 'text-white font-bold' : 'text-gray-400 hover:text-white'
    }`}
  >
    {label}
  </button>
);

const Navbar: React.FC<NavbarProps> = ({ currentView, onSetView, onSearchTermChange, onSignOut, profile }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${isScrolled ? 'bg-[#0F172A]/95 backdrop-blur-sm' : 'bg-transparent'}`}>
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-28">
        <div className="flex items-center space-x-8">
          <div className="cursor-pointer" onClick={() => onSetView('home')}>
             <img src="https://chemorena.com/redfliz.png" alt="RedFlix Logo" className="h-24 w-auto" />
          </div>
          <nav className="hidden md:flex items-center space-x-2">
            <NavLink label="Início" isActive={currentView === 'home'} onClick={() => onSetView('home')} />
            <NavLink label="Séries" isActive={currentView === 'tvshows'} onClick={() => onSetView('tvshows')} />
            <NavLink label="Filmes" isActive={currentView === 'movies'} onClick={() => onSetView('movies')} />
            <NavLink label="Ao Vivo" isActive={currentView === 'channels'} onClick={() => onSetView('channels')} />
            <NavLink label="Minha Lista" isActive={currentView === 'myList'} onClick={() => onSetView('myList')} />
          </nav>
        </div>
        
        <div className="flex items-center space-x-4 text-gray-200">
           <div className={`flex items-center border-2 bg-transparent rounded-md transition-all duration-300 ${isSearchFocused ? 'border-white' : 'border-gray-600'}`}>
               <input 
                  type="text"
                  placeholder="Buscar títulos..."
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  onChange={(e) => onSearchTermChange(e.target.value)}
                  className="bg-transparent text-white placeholder-gray-400 text-sm px-3 py-1.5 w-64 focus:outline-none"
               />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
           </div>
           <div className="flex items-center space-x-2 cursor-pointer group relative">
                <span className="font-semibold hidden sm:block">{profile.name}</span>
                <img src={profile.avatarUrl} alt={profile.name} className="w-9 h-9 rounded-full object-cover border-2 border-transparent group-hover:border-white transition" />
                <div className="absolute top-full right-0 mt-2 w-48 bg-black/90 border border-gray-700 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                    <a onClick={() => onSetView('admin')} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 cursor-pointer">Configurações</a>
                    <a onClick={onSignOut} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 cursor-pointer">Sair</a>
                </div>
           </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;