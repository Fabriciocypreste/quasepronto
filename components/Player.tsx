
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Movie, TmdbTvDetails, TmdbSeasonDetails, TmdbEpisode } from '../types';
import { searchContent, getContentDetails, getTvSeasonDetails, IMAGE_BASE_URL } from '../services/tmdbService';


// HLS.js will be available globally via script tag in index.html
declare const Hls: any;

interface PlayerProps {
  movie: Movie;
  allMovies: Movie[];
  onBack: () => void;
  onPlayAnotherMovie: (movie: Movie) => void;
}

const parseSeriesTitle = (title: string): { seriesName: string; season: number; episode: number } | null => {
    const match = title.match(/(.+) S(\d{1,2})E(\d{1,2})/i);
    if (match) {
        return {
            seriesName: match[1].trim(),
            season: parseInt(match[2], 10),
            episode: parseInt(match[3], 10),
        };
    }
    return null;
};

const Player: React.FC<PlayerProps> = ({ movie, allMovies, onBack, onPlayAnotherMovie }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  const hlsInstanceRef = useRef<any>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [showSettings, setShowSettings] = useState<'main' | 'speed' | 'audio' | 'subtitles' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState(0);

  const [selectedAudio, setSelectedAudio] = useState('Português');
  const [selectedSubtitle, setSelectedSubtitle] = useState('Desativado');
  const mockAudioTracks = ['Português', 'English', 'Español'];
  const mockSubtitles = ['Desativado', 'Português', 'English'];

  // Series-specific state
  const [isLoadingSeriesData, setIsLoadingSeriesData] = useState(false);
  const [seriesData, setSeriesData] = useState<{
    seriesDetails: TmdbTvDetails;
    seasonDetails: TmdbSeasonDetails; // Details of the *playing* season
    allEpisodesForSeries: Movie[];
  } | null>(null);
  const [seriesInfo, setSeriesInfo] = useState<{ seriesName: string; season: number; episode: number } | null>(null);
  const [showEpisodesPanel, setShowEpisodesPanel] = useState(false);
  const [panelSeasonNumber, setPanelSeasonNumber] = useState<number | null>(null);
  const [panelSeasonDetails, setPanelSeasonDetails] = useState<TmdbSeasonDetails | null>(null);
  const [isFetchingPanelSeason, setIsFetchingPanelSeason] = useState(false);


  // Use refs to hold callbacks to avoid stale closures in event listeners
  const handleNextEpisodeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const handleFullscreenChange = () => {
        setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
        document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleEpisodeSelect = useCallback((episode: TmdbEpisode) => {
    if (!seriesData) return;
    
    const pattern = new RegExp(`S0?${episode.season_number}E0?${episode.episode_number}`, 'i');
    const episodeMovie = seriesData.allEpisodesForSeries.find(m => pattern.test(m.title));

    if (episodeMovie) {
        onPlayAnotherMovie(episodeMovie);
    } else {
        console.warn(`Could not find stream for episode S${episode.season_number}E${episode.episode_number}`);
        alert('Não foi possível encontrar o stream para este episódio.');
    }
  }, [seriesData, onPlayAnotherMovie]);
  
  const handleNextEpisode = useCallback(() => {
    if (!seriesInfo || !seriesData) return;

    const currentEpisodeIndex = seriesData.seasonDetails.episodes.findIndex(
        e => e.episode_number === seriesInfo.episode
    );

    if (currentEpisodeIndex > -1 && currentEpisodeIndex < seriesData.seasonDetails.episodes.length - 1) {
        const nextEpisode = seriesData.seasonDetails.episodes[currentEpisodeIndex + 1];
        handleEpisodeSelect(nextEpisode);
    } else {
        console.log("No next episode or it's the season finale.");
    }
  }, [seriesData, seriesInfo, handleEpisodeSelect]);
  
  handleNextEpisodeRef.current = handleNextEpisode;

  const handleSeasonChange = async (newSeasonNumber: number) => {
    if (!seriesData || newSeasonNumber === panelSeasonNumber) return;

    setIsFetchingPanelSeason(true);
    setPanelSeasonNumber(newSeasonNumber);
    setPanelSeasonDetails(null); // Clear old details while fetching

    try {
        const newSeasonDetails = await getTvSeasonDetails(seriesData.seriesDetails.id, newSeasonNumber);
        setPanelSeasonDetails(newSeasonDetails);
    } catch (error) {
        console.error(`Failed to fetch season ${newSeasonNumber} details:`, error);
        // Optionally, set an error state to show in the panel
    } finally {
        setIsFetchingPanelSeason(false);
    }
  };

  useEffect(() => {
    const loadSeriesData = async () => {
        const parsedInfo = parseSeriesTitle(movie.title);
        setSeriesInfo(parsedInfo);

        if (parsedInfo) {
            setIsLoadingSeriesData(true);
            setSeriesData(null);
            setShowEpisodesPanel(false);
            setPanelSeasonNumber(parsedInfo.season);
            try {
                const searchResult = await searchContent(parsedInfo.seriesName);
                if (searchResult && searchResult.media_type === 'tv') {
                    const seriesDetails = await getContentDetails(searchResult.id, 'tv') as TmdbTvDetails;
                    const seasonDetails = await getTvSeasonDetails(searchResult.id, parsedInfo.season);
                    setPanelSeasonDetails(seasonDetails); // Also set panel details initially
                    
                    const cleanedSeriesName = parsedInfo.seriesName.replace(/[:'()]/g, "").trim().toLowerCase();
                    const allEpisodesForSeries = allMovies.filter(m => 
                        m.title.replace(/[:'()]/g, "").trim().toLowerCase().startsWith(cleanedSeriesName)
                    );

                    setSeriesData({ seriesDetails, seasonDetails, allEpisodesForSeries });
                }
            } catch (error) {
                console.error("Failed to load series data:", error);
            } finally {
                setIsLoadingSeriesData(false);
            }
        } else {
            setSeriesData(null);
            setPanelSeasonDetails(null);
            setPanelSeasonNumber(null);
        }
    };

    loadSeriesData();
  }, [movie, allMovies]);

  const formatTime = (timeInSeconds: number) => {
    if (!isFinite(timeInSeconds) || isNaN(timeInSeconds)) {
      return '00:00';
    }
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    const parts = [minutes, seconds].map(part => String(part).padStart(2, '0'));
    if (hours > 0) {
      parts.unshift(String(hours));
    }
    return parts.join(':');
  };
  
  const hideControls = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = window.setTimeout(() => {
      setAreControlsVisible(false);
      setShowSettings(null);
    }, 3000);
  }, []);
  
  const showControls = useCallback(() => {
     if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setAreControlsVisible(true);
    if(isPlaying) hideControls();
  }, [hideControls, isPlaying]);


  useEffect(() => {
    if (isPlaying) {
      showControls();
    }
     return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, showControls]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(e => console.error("Play failed", e));
      } else {
        videoRef.current.pause();
      }
    }
  };
  
  const handleSeek = (delta: number) => {
    if(videoRef.current) {
      videoRef.current.currentTime += delta;
    }
  }
  
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(videoRef.current) {
      const newTime = (Number(e.target.value) / 100) * duration;
      videoRef.current.currentTime = newTime;
    }
  }

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLInputElement>) => {
    if (!isFinite(duration) || duration === 0) return;
    const target = e.target as HTMLInputElement;
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const percentage = x / width;
    const time = duration * percentage;
    setHoverTime(time);
    setHoverPosition(x);
  };

  const handleProgressMouseLeave = () => {
    setHoverTime(null);
  };
  
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    if(videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = newVolume === 0;
    }
  }
  
  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if(videoRef.current) {
      videoRef.current.muted = newMuted;
      setVolume(newMuted ? 0 : videoRef.current.volume);
    }
  }

  const togglePictureInPicture = async () => {
    if (videoRef.current) {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    }
  }

  const toggleFullscreen = () => {
    const playerElement = document.querySelector('.fixed.inset-0.bg-black.z-50');
    if (!playerElement) return;

    if (!isFullscreen) {
        playerElement.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
  };
  
  const handlePlaybackRateChange = (rate: number) => {
    if(videoRef.current) {
        videoRef.current.playbackRate = rate;
        setPlaybackRate(rate);
        setShowSettings('main');
    }
  }

  const handleVideoError = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.error) return;

    switch (video.error.code) {
        case video.error.MEDIA_ERR_ABORTED:
            setError('A reprodução do vídeo foi interrompida.');
            break;
        case video.error.MEDIA_ERR_NETWORK:
            setError('Ocorreu um erro de rede. Verifique sua conexão e tente novamente.');
            break;
        case video.error.MEDIA_ERR_DECODE:
            setError('O vídeo parece estar corrompido ou em um formato não suportado.');
            break;
        case video.error.MEDIA_ERR_SRC_NOT_SUPPORTED:
            setError('Não foi possível carregar o vídeo. O formato pode não ser suportado ou o link está quebrado.');
            break;
        default:
            setError('Ocorreu um erro inesperado ao tentar reproduzir o vídeo.');
            break;
    }
  }, []);

  const loadVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setError(null);
    if (hlsInstanceRef.current) {
        hlsInstanceRef.current.destroy();
    }

    const streamUrl = movie.streamUrl;

    if (streamUrl.includes('.m3u8')) {
        if (Hls.isSupported()) {
            const hls = new Hls();
            hlsInstanceRef.current = hls;
            hls.loadSource(streamUrl);
            hls.attachMedia(video);
            hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                    console.error('HLS Fatal Error:', data);
                    setError('Ocorreu um erro crítico ao carregar o stream de vídeo. Tente novamente.');
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = streamUrl;
        } else {
            setError("Seu navegador não suporta a reprodução de HLS.");
        }
    } else {
        video.src = streamUrl;
    }

    video.play().catch(() => setIsPlaying(false));
  }, [movie.streamUrl]);

  const handleRetry = () => {
      loadVideo();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    loadVideo();

    const updateProgress = () => {
      if (!isFinite(video.duration)) return;
      setProgress((video.currentTime / video.duration) * 100);
      setCurrentTime(video.currentTime);
    };
    const setVideoDuration = () => {
      if (isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
        if (seriesInfo) { // This is stale, need ref
            handleNextEpisodeRef.current();
        }
    };

    video.addEventListener('timeupdate', updateProgress);
    video.addEventListener('loadedmetadata', setVideoDuration);
    video.addEventListener('durationchange', setVideoDuration);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('error', handleVideoError);
    video.addEventListener('ended', onEnded);

    return () => {
      if (hlsInstanceRef.current) {
        hlsInstanceRef.current.destroy();
        hlsInstanceRef.current = null;
      }
      video.removeEventListener('timeupdate', updateProgress);
      video.removeEventListener('loadedmetadata', setVideoDuration);
      video.removeEventListener('durationchange', setVideoDuration);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('error', handleVideoError);
      video.removeEventListener('ended', onEnded);
    };
  }, [movie.streamUrl, loadVideo, handleVideoError, seriesInfo]);

  const isLive = !isFinite(duration);
  const title = seriesData ? `${seriesData.seriesDetails.name} - S${seriesInfo?.season} E${seriesInfo?.episode}` : movie.title;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center">
       <div 
        className="w-full h-full relative group"
        onMouseMove={showControls}
        onMouseLeave={() => isPlaying && hideControls()}
       >
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          onClick={handlePlayPause}
        >
          <track kind="captions" srcLang="en" label="English" />
        </video>

        {error && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 text-white text-center p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-xl font-bold mb-2">Erro na Reprodução</h2>
                <p className="max-w-md mb-6">{error}</p>
                <button 
                    onClick={handleRetry}
                    className="px-6 py-2 bg-teal-600 text-white font-semibold rounded-md hover:bg-teal-700 transition-colors"
                >
                    Tentar Novamente
                </button>
            </div>
        )}

        <div className={`absolute inset-0 bg-black/30 transition-opacity duration-300 pointer-events-none ${areControlsVisible && !error ? 'opacity-100' : 'opacity-0'}`}>
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent pointer-events-auto">
            <div className="flex items-center">
              <button onClick={onBack} className="text-white hover:text-teal-400 transition-colors duration-200 z-10" aria-label="Back">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h1 className="text-white text-xl ml-4 font-semibold">{title}</h1>
              {seriesData && (
                  <button 
                      onClick={() => setShowEpisodesPanel(true)} 
                      title="Episódios"
                      className="ml-4 text-white p-1.5 rounded-full hover:bg-white/20 transition-colors"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13H5V11H3V13ZM3 17H5V15H3V17ZM3 9H5V7H3V9ZM7 13H21V11H7V13ZM7 17H21V15H7V17ZM7 7V9H21V7H7Z" /></svg>
                  </button>
              )}
            </div>
          </div>
          
          {/* Center Play Button */}
           <div className="absolute inset-0 flex items-center justify-center">
                {!isPlaying && !error && (
                     <button onClick={handlePlayPause} className="p-4 bg-black/50 rounded-full text-white pointer-events-auto hover:bg-teal-600 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                    </button>
                )}
           </div>
           
           {/* Episodes Panel */}
           {seriesData && (
                 <div className={`absolute top-0 right-0 bottom-0 w-full md:w-96 bg-black/90 backdrop-blur-md z-30 transform transition-transform duration-300 ease-in-out pointer-events-auto ${showEpisodesPanel ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="p-4 flex flex-col h-full">
                        <div className="flex justify-between items-center mb-4 flex-shrink-0">
                            <h3 className="text-xl font-bold text-white">{panelSeasonDetails?.name || 'Episódios'}</h3>
                            <button onClick={() => setShowEpisodesPanel(false)} className="text-white hover:text-teal-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        {seriesData.seriesDetails.seasons && seriesData.seriesDetails.seasons.length > 1 && (
                            <div className="mb-4 flex-shrink-0">
                                <select
                                    value={panelSeasonNumber || ''}
                                    onChange={(e) => handleSeasonChange(Number(e.target.value))}
                                    className="w-full bg-gray-800/70 border border-gray-700 text-white rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    aria-label="Selecionar temporada"
                                >
                                {seriesData.seriesDetails.seasons
                                    .filter(s => s.episode_count > 0)
                                    .sort((a,b) => a.season_number - b.season_number)
                                    .map(season => (
                                        <option key={season.id} value={season.season_number}>
                                            {season.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="overflow-y-auto scrollbar-hide flex-grow">
                            {isLoadingSeriesData || isFetchingPanelSeason ? (
                                 <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div></div>
                            ) : panelSeasonDetails && panelSeasonDetails.episodes.length > 0 ? (
                                <ul className="space-y-2">
                                    {panelSeasonDetails.episodes.map(ep => (
                                        <li 
                                            key={ep.id} 
                                            onClick={() => handleEpisodeSelect(ep)}
                                            className={`flex items-start p-2 rounded-md cursor-pointer transition-colors ${ep.episode_number === seriesInfo?.episode && panelSeasonDetails.season_number === seriesInfo?.season ? 'bg-teal-600/30' : 'hover:bg-gray-800/70'}`}
                                        >
                                            <div className="w-32 flex-shrink-0 mr-3 relative">
                                                <img 
                                                    src={ep.still_path ? `${IMAGE_BASE_URL}w300${ep.still_path}` : movie.logoUrl} 
                                                    alt={ep.name}
                                                    className="w-full aspect-video object-cover rounded"
                                                />
                                                {ep.episode_number === seriesInfo?.episode && panelSeasonDetails.season_number === seriesInfo?.season && (
                                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" /></svg>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-white">
                                                <h4 className="font-bold text-sm">{ep.episode_number}. {ep.name}</h4>
                                                <p className="text-xs text-gray-400 mt-1 line-clamp-3">{ep.overview}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-400 text-center mt-8">Nenhum episódio encontrado para esta temporada.</p>
                            )}
                        </div>
                    </div>
                 </div>
            )}


          {/* Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent pointer-events-auto">
            {/* Progress Bar */}
            {!isLive && (
              <div className="relative group/progress mb-2">
                {/* Tooltip that shows time on hover */}
                {hoverTime !== null && (
                  <div
                    className="absolute bottom-5 bg-black/80 text-white text-xs px-2 py-1 rounded pointer-events-none"
                    style={{ left: `${hoverPosition}px`, transform: 'translateX(-50%)' }}
                  >
                    {formatTime(hoverTime)}
                  </div>
                )}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress || 0}
                  onChange={handleProgressChange}
                  onMouseMove={handleProgressMouseMove}
                  onMouseLeave={handleProgressMouseLeave}
                  className="w-full h-1.5 bg-gray-500/50 rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
              </div>
            )}
            <div className="flex justify-between items-center text-white">
              <div className="flex items-center space-x-4">
                 <button onClick={handlePlayPause}>
                  {isPlaying ? 
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg> :
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                  }
                </button>
                {!isLive && (
                  <>
                    <button onClick={() => handleSeek(-10)}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M8.447 1.026a.75.75 0 00-1.06 0l-5.25 5.25a.75.75 0 000 1.06l5.25 5.25a.75.75 0 101.06-1.06L3.78 6.75l4.667-4.667a.75.75 0 000-1.056zM16.197 1.026a.75.75 0 00-1.06 0l-5.25 5.25a.75.75 0 000 1.06l5.25 5.25a.75.75 0 101.06-1.06L11.53 6.75l4.667-4.667a.75.75 0 000-1.056z" /></svg></button>
                    {seriesInfo && <button onClick={handleNextEpisode} title="Próximo Episódio"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M3 8V16L11 12L3 8ZM13 8V16H15V8H13Z" /></svg></button>}
                    <button onClick={() => handleSeek(10)}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M11.553 1.026a.75.75 0 011.06 0l5.25 5.25a.75.75 0 010 1.06l-5.25 5.25a.75.75 0 11-1.06-1.06L16.22 6.75 11.553 2.06a.75.75 0 010-1.033zM3.803 1.026a.75.75 0 011.06 0l5.25 5.25a.75.75 0 010 1.06l-5.25 5.25a.75.75 0 11-1.06-1.06L8.47 6.75 3.803 2.06a.75.75 0 010-1.033z" /></svg></button>
                  </>
                )}
                <div className="flex items-center space-x-2">
                    <button onClick={toggleMute}>
                        {isMuted ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4a1 1 0 011.707-.707l3.707 3.707a1 1 0 010 1.414l-3.707 3.707A1 1 0 017 11V4zm9.37 1.625a.75.75 0 00-1.06-.02l-2.013 1.725A1.375 1.375 0 0012.25 8v4c0 .48.256.913.647 1.17l2.013 1.725a.75.75 0 10.99-1.13l-1.7-1.455a.125.125 0 010-.19l1.7-1.456a.75.75 0 00.07-1.04z" /></svg>}
                    </button>
                    <input type="range" min="0" max="1" step="0.05" value={volume} onChange={handleVolumeChange} className="w-24 h-1.5 bg-gray-500/50 rounded-lg appearance-none cursor-pointer accent-white" />
                </div>
                <div className="text-sm font-mono">
                  {isLive ? <span className='bg-red-600 px-2 py-1 rounded text-xs font-bold'>AO VIVO</span> : `${formatTime(currentTime)} / ${formatTime(duration)}`}
                </div>
              </div>

              <div className="flex items-center space-x-4 relative">
                {showSettings && (
                  <div className="absolute bottom-12 right-0 bg-black/80 rounded-md p-2 text-sm w-48">
                    {/* Main Menu */}
                    {showSettings === 'main' && (
                      <>
                        {!isLive && (
                          <button onClick={() => setShowSettings('speed')} className="flex justify-between w-full text-left p-2 hover:bg-gray-700 rounded">
                            <span>Velocidade</span>
                            <span className="text-gray-400">{playbackRate === 1 ? 'Normal' : `${playbackRate}x`} &rsaquo;</span>
                          </button>
                        )}
                        <button onClick={() => setShowSettings('audio')} className="flex justify-between w-full text-left p-2 hover:bg-gray-700 rounded">
                          <span>Áudio</span>
                          <span className="text-gray-400">{selectedAudio} &rsaquo;</span>
                        </button>
                        <button onClick={() => setShowSettings('subtitles')} className="flex justify-between w-full text-left p-2 hover:bg-gray-700 rounded">
                          <span>Legendas</span>
                          <span className="text-gray-400">{selectedSubtitle} &rsaquo;</span>
                        </button>
                      </>
                    )}
                    {/* Speed Sub-menu */}
                    {showSettings === 'speed' && !isLive && (
                      <>
                        <button onClick={() => setShowSettings('main')} className="flex items-center w-full text-left p-2 hover:bg-gray-700 rounded mb-1 font-bold">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                          Velocidade
                        </button>
                        <div className="border-t border-gray-600 my-1 mx-2"></div>
                        {[0.5, 1, 1.5, 2].map(rate => (
                          <button key={rate} onClick={() => handlePlaybackRateChange(rate)} className={`block w-full text-left p-2 pl-4 hover:bg-gray-700 rounded ${playbackRate === rate ? 'font-bold text-teal-400' : ''}`}>
                             {playbackRate === rate && '✓ '}{rate === 1 ? 'Normal' : `${rate}x`}
                          </button>
                        ))}
                      </>
                    )}
                     {showSettings === 'audio' && (
                       <>
                        <button onClick={() => setShowSettings('main')} className="flex items-center w-full text-left p-2 hover:bg-gray-700 rounded mb-1 font-bold">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                           Áudio
                        </button>
                        <div className="border-t border-gray-600 my-1 mx-2"></div>
                        {mockAudioTracks.map(track => (
                          <button key={track} onClick={() => { setSelectedAudio(track); setShowSettings('main'); }} className={`block w-full text-left p-2 pl-4 hover:bg-gray-700 rounded ${selectedAudio === track ? 'font-bold text-teal-400' : ''}`}>
                             {selectedAudio === track && '✓ '}{track}
                          </button>
                        ))}
                       </>
                    )}
                     {showSettings === 'subtitles' && (
                       <>
                        <button onClick={() => setShowSettings('main')} className="flex items-center w-full text-left p-2 hover:bg-gray-700 rounded mb-1 font-bold">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                           Legendas
                        </button>
                        <div className="border-t border-gray-600 my-1 mx-2"></div>
                        {mockSubtitles.map(sub => (
                           <button key={sub} onClick={() => { setSelectedSubtitle(sub); setShowSettings('main'); }} className={`block w-full text-left p-2 pl-4 hover:bg-gray-700 rounded ${selectedSubtitle === sub ? 'font-bold text-teal-400' : ''}`}>
                              {selectedSubtitle === sub && '✓ '}{sub}
                          </button>
                        ))}
                       </>
                     )}
                  </div>
                )}
                
                <button onClick={togglePictureInPicture} title="Picture-in-Picture"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor"><path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z"></path></svg></button>
                <button onClick={() => setShowSettings(showSettings ? null : 'main')} title="Configurações">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-1.57 1.996A1.532 1.532 0 013.17 8.51c-1.56.38-1.56 2.6 0 2.98a1.532 1.532 0 01.948 2.286c-.836 1.372.734 2.942 1.996 1.57a1.532 1.532 0 012.286.948c.38 1.56 2.6 1.56 2.98 0a1.532 1.532 0 012.286-.948c1.372.836 2.942-.734-1.57-1.996A1.532 1.532 0 0116.83 11.49c1.56-.38 1.56-2.6 0-2.98a1.532 1.532 0 01-.948-2.286c.836-1.372-.734-2.942-1.996-1.57A1.532 1.532 0 0111.49 3.17zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" /></svg>
                </button>
                <button onClick={toggleFullscreen} title={isFullscreen ? "Sair da Tela Cheia" : "Tela Cheia"}>
                    {isFullscreen ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9V4.5M15 9h4.5M15 9l5.25-5.25M15 15v4.5M15 15h4.5M15 15l5.25 5.25" />
                        </svg>
                    ) : (
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M20.25 3.75v4.5m0-4.5h-4.5m4.5 0L15 9m-11.25 6v4.5m0-4.5h4.5m-4.5 0L9 15m11.25 6v4.5m0-4.5h-4.5m4.5 0L15 15" />
                       </svg>
                    )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;
