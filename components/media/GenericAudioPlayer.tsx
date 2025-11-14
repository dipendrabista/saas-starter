/**
 * Generic Audio Player Component
 * 
 * A flexible audio player component with controls
 */

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipForward, SkipBack } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericAudioPlayerProps {
  src: string;
  title?: string;
  artist?: string;
  coverImage?: string;
  autoplay?: boolean;
  loop?: boolean;
  showInfo?: boolean;
  showCover?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'modern';
  className?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export const GenericAudioPlayer: React.FC<GenericAudioPlayerProps> = ({
  src,
  title,
  artist,
  coverImage,
  autoplay = false,
  loop = false,
  showInfo = true,
  showCover = true,
  size = 'md',
  variant = 'default',
  className,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
}) => {
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  const sizeClasses = {
    sm: {
      player: 'h-16',
      cover: 'w-12 h-12',
    },
    md: {
      player: 'h-20',
      cover: 'w-16 h-16',
    },
    lg: {
      player: 'h-24',
      cover: 'w-20 h-20',
    },
  };

  const variantClasses = {
    default: 'bg-gray-100 rounded-lg border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl shadow-lg',
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration);
      onTimeUpdate?.(audio.currentTime, audio.duration);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration));

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
    };
  }, [onTimeUpdate]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      onPause?.();
    } else {
      audio.play();
      setIsPlaying(true);
      onPlay?.();
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = (parseFloat(e.target.value) / 100) * duration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newVolume = parseFloat(e.target.value) / 100;
    audio.volume = newVolume;
    setVolume(newVolume);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = Math.max(0, Math.min(duration, currentTime + seconds));
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={cn('w-full', sizeClasses[size].player, variantClasses[variant], className)}>
      <audio
        ref={audioRef}
        src={src}
        autoPlay={autoplay}
        loop={loop}
        muted={isMuted}
        volume={volume}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
      />

      <div className="flex items-center space-x-4 p-4">
        {showCover && coverImage && (
          <img
            src={coverImage}
            alt={title || 'Cover'}
            className={cn('rounded-lg object-cover', sizeClasses[size].cover)}
          />
        )}

        {showInfo && (title || artist) && (
          <div className="flex-1 min-w-0">
            {title && (
              <div className={cn('font-medium truncate', variant === 'modern' ? 'text-white' : 'text-gray-900')}>
                {title}
              </div>
            )}
            {artist && (
              <div className={cn('text-sm truncate', variant === 'modern' ? 'text-white/80' : 'text-gray-600')}>
                {artist}
              </div>
            )}
          </div>
        )}

        <div className="flex-1 flex items-center space-x-2">
          <button
            onClick={() => skip(-10)}
            className={cn(
              'p-1 rounded-full transition-colors',
              variant === 'modern' ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            onClick={togglePlay}
            className={cn(
              'p-2 rounded-full transition-colors',
              variant === 'modern' ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            )}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>

          <button
            onClick={() => skip(10)}
            className={cn(
              'p-1 rounded-full transition-colors',
              variant === 'modern' ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center space-x-2 flex-1">
          <span className={cn('text-xs', variant === 'modern' ? 'text-white' : 'text-gray-600')}>
            {formatTime(currentTime)}
          </span>
          
          <input
            type="range"
            min="0"
            max="100"
            value={progressPercentage}
            onChange={handleSeek}
            className="flex-1 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, ${variant === 'modern' ? 'white' : 'blue-600'} 0%, ${variant === 'modern' ? 'white' : 'blue-600'} ${progressPercentage}%, rgba(255,255,255,0.3) ${progressPercentage}%, rgba(255,255,255,0.3) 100%)`,
            }}
          />
          
          <span className={cn('text-xs', variant === 'modern' ? 'text-white' : 'text-gray-600')}>
            {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={toggleMute}
            className={cn(
              'p-1 rounded-full transition-colors',
              variant === 'modern' ? 'text-white hover:bg-white/20' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          
          <input
            type="range"
            min="0"
            max="100"
            value={volume * 100}
            onChange={handleVolumeChange}
            className="w-16 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default GenericAudioPlayer;
