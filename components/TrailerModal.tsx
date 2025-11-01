import React, { useState, useEffect } from 'react';
import { TmdbVideo } from '../types';
import { searchContent, getContentVideos } from '../services/tmdbService';

interface TrailerModalProps {
  movieTitle: string;
  onClose: () => void;
}

const TrailerModal: React.FC<TrailerModalProps> = ({ movieTitle, onClose }) => {
  const [trailer, setTrailer] = useState<TmdbVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrailer = async () => {
      setLoading(true);
      setError(null);
      setTrailer(null);
      try {
        const searchResult = await searchContent(movieTitle);
        if (searchResult) {
          const videos = await getContentVideos(searchResult.id, searchResult.media_type);
          if (videos.length > 0) {
            setTrailer(videos[0]); // Get the best trailer (already sorted by official)
          } else {
            setError('Nenhum trailer encontrado para este título.');
          }
        } else {
          setError('Conteúdo não encontrado no The Movie Database.');
        }
      } catch (err) {
        console.error("Failed to fetch trailer:", err);
        if (err instanceof Error) {
            setError(`Falha ao buscar o trailer: ${err.message}`);
        } else {
            setError('Ocorreu um erro desconhecido ao buscar o trailer.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (movieTitle) {
      fetchTrailer();
    }
  }, [movieTitle]);

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-[#181818] rounded-lg shadow-2xl w-full max-w-4xl aspect-video relative flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 bg-gradient-to-b from-black/70 to-transparent z-10">
          <h2 className="text-xl font-bold text-white truncate pr-10">Trailer: {movieTitle}</h2>
          <button
            onClick={onClose}
            className="text-white bg-black/50 rounded-full p-1.5 hover:bg-white hover:text-black transition-colors duration-200"
            aria-label="Fechar modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="w-full h-full flex items-center justify-center">
          {loading && (
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent border-solid rounded-full animate-spin"></div>
          )}
          {error && !loading && (
            <div className="text-center p-4">
              <p className="text-gray-300">{error}</p>
            </div>
          )}
          {trailer && !loading && (
            <iframe
              className="w-full h-full rounded-lg"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&modestbranding=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrailerModal;
