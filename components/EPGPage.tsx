import React, { useState, useMemo } from 'react';
import { Movie } from '../types';

// Static categories for the sidebar, matching the visual style of the screenshot
const sidebarCategories = [
  'Pluto TV', 'Movies', 'Festive', 'Series', 'Retro', 'Visual Error X',
  'Reality', 'Curiosities', 'News', 'Sports', 'South Park', 'Comedy', 'Entertainment'
];

interface EPGPageProps {
  channels: Movie[];
  onPlayChannel: (channel: Movie) => void;
  allContent: Movie[]; // Prop passed by MainApp, kept for compatibility
}

const Sidebar: React.FC<{ activeCategory: string; setActiveCategory: (category: string) => void; }> = ({ activeCategory, setActiveCategory }) => (
    // Sidebar is sticky to allow scrolling the channel list independently. Hidden on smaller screens for better layout.
    <aside className="w-64 bg-[#0F172A] p-6 space-y-2 flex-shrink-0 h-full sticky top-32 overflow-y-auto scrollbar-hide max-h-[calc(100vh-8rem)] hidden lg:block">
        {sidebarCategories.map(category => (
            <button 
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`w-full text-left px-4 py-2 rounded-md text-lg transition-colors ${
                    activeCategory === category 
                    ? 'bg-orange-600 text-white font-bold' 
                    : 'text-gray-400 hover:bg-gray-800'
                }`}
            >
                {category}
            </button>
        ))}
    </aside>
);

const ChannelCard: React.FC<{ channel: Movie; onPlay: (channel: Movie) => void; }> = ({ channel, onPlay }) => {
    // Fake progress and time left for visual effect, as real EPG data is not available
    const progress = useMemo(() => Math.floor(Math.random() * 80) + 10, [channel.id]);
    const timeLeft = useMemo(() => Math.floor(Math.random() * 50) + 5, [channel.id]);

    return (
        <div onClick={() => onPlay(channel)} className="bg-[#1F2937] p-4 rounded-lg flex space-x-4 items-center h-full cursor-pointer hover:bg-gray-700 transition-colors duration-200">
            <img 
                src={channel.logoUrl} 
                alt={`${channel.title} logo`} 
                className="w-16 h-16 object-contain flex-shrink-0 bg-gray-900 rounded-lg p-1"
                onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; 
                    target.src = `https://picsum.photos/seed/${channel.id}/200`;
                }}
            />
            <div className="flex-grow overflow-hidden">
                <h3 className="font-bold text-white truncate">{channel.title}</h3>
                <p className="text-sm text-gray-400">{`${timeLeft} min left`}</p>
                <div className="w-full bg-gray-600 rounded-full h-1.5 mt-2">
                    <div className="bg-white h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
            </div>
        </div>
    );
};

const EPGPage: React.FC<EPGPageProps> = ({ channels, onPlayChannel }) => {
    const [activeCategory, setActiveCategory] = useState('News'); // 'News' is the default active category from the screenshot

    const filteredChannels = useMemo(() => {
        // This filtering is an approximation, mapping static sidebar categories to dynamic data.
        const categoryLower = activeCategory.toLowerCase();
        
        // Simple mapping for demonstration
        if (categoryLower === 'news') return channels.filter(c => c.category.toLowerCase().includes('not')); // 'noticias'
        if (categoryLower === 'sports') return channels.filter(c => c.category.toLowerCase().includes('esporte'));
        if (categoryLower === 'movies') return channels.filter(c => c.category.toLowerCase().includes('filme'));
        if (categoryLower === 'series') return channels.filter(c => c.category.toLowerCase().includes('série'));

        // Fallback for other categories to show all channels, ensuring content is always visible.
        return channels;
    }, [activeCategory, channels]);

    return (
        <div className="bg-[#0F172A] text-white font-['Lato',_sans-serif]">
            <div className="flex">
                <Sidebar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
                <main className="flex-1 p-6">
                    <h1 className="text-4xl font-extrabold mb-6">Live</h1>
                    {channels.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                            {filteredChannels.length > 0 ? (
                                filteredChannels.map((channel) => (
                                    <ChannelCard key={channel.id} channel={channel} onPlay={onPlayChannel} />
                                ))
                            ) : (
                                // If filtering results in no channels, show a helpful message
                                <div className="col-span-full text-center py-20 text-gray-500">
                                    <p>Nenhum canal encontrado para a categoria "{activeCategory}".</p>
                                    <p className="text-sm mt-2">Exibindo todos os canais disponíveis.</p>
                                    {/* And render all channels below */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 mt-8">
                                       {channels.map((channel) => (
                                           <ChannelCard key={channel.id} channel={channel} onPlay={onPlayChannel} />
                                       ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                         <div className="text-center py-20 text-gray-500">
                            <h2 className="text-2xl">Nenhum canal ao vivo encontrado.</h2>
                            <p className="mt-2">Verifique a fonte de dados ou tente novamente mais tarde.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default EPGPage;
