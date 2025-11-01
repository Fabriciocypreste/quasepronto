import React from 'react';

type View = 'home' | 'movies' | 'tvshows' | 'myList' | 'admin' | 'channels';

interface BottomNavProps {
  currentView: View;
  onSetView: (view: View) => void;
  onSearch: () => void;
}

const NavItem: React.FC<{
  label: string;
  view?: View;
  // Fix: Replaced JSX.Element with React.ReactElement to resolve the "Cannot find namespace 'JSX'" error.
  icon: React.ReactElement;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
      isActive ? 'text-teal-500' : 'text-gray-500 dark:text-gray-400'
    }`}
  >
    {icon}
    <span className="text-xs font-medium">{label}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onSetView, onSearch }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-gray-200 dark:border-gray-800 flex items-center justify-around md:hidden z-40">
      <NavItem
        label="Início"
        view="home"
        onClick={() => onSetView('home')}
        isActive={currentView === 'home'}
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>}
      />
      <NavItem
        label="Canais"
        view="channels"
        onClick={() => onSetView('channels')}
        isActive={currentView === 'channels'}
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17.25v-.001M9.75 14.25v-.001M9.75 11.25v-.001M9.75 8.25v-.001M14.25 17.25v-.001M14.25 14.25v-.001M14.25 11.25v-.001M14.25 8.25v-.001M4.5 21V3m0 0h15M4.5 3v18m0 0h15m0 0V3m0 0h-15" /></svg>}
      />
       <NavItem
        label="Buscar"
        onClick={onSearch}
        isActive={false} // Search is an action, not a view
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
      />
      <NavItem
        label="Minha Lista"
        view="myList"
        onClick={() => onSetView('myList')}
        isActive={currentView === 'myList'}
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>}
      />
    </div>
  );
};

export default BottomNav;