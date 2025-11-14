/**
 * Voice Messages & Audio Features UI Component
 * 
 * Advanced audio messaging with recording, playback, and transcription
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Square, 
  Volume2, 
  VolumeX, 
  Download, 
  Upload, 
  MessageCircle, 
  Clock, 
  FileAudio, 
  Trash2, 
  Share2, 
  Settings, 
  Headphones,
  Speaker,
  Music,
  Radio,
  Zap,
  Timer,
  CheckCircle,
  AlertCircle,
  Info,
  BarChart3,
  Eye,
  Accessibility,
  Languages,
  Captions,
  Volume1,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceMessage {
  id: string;
  content: string;
  audioUrl: string;
  duration: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  timestamp: Date;
  transcription?: string;
  isTranscribed: boolean;
  waveform?: number[];
  quality: 'low' | 'medium' | 'high';
  format: 'mp3' | 'wav' | 'ogg';
  fileSize: number;
  // Enhanced features
  analytics?: {
    playCount: number;
    downloadCount: number;
    shareCount: number;
    transcriptionAccuracy?: number;
    listeningTime?: number;
  };
  accessibility?: {
    hasTranscript: boolean;
    hasCaptions: boolean;
    hasAudioDescription: boolean;
    language?: string;
    readingLevel?: 'basic' | 'intermediate' | 'advanced';
  };
}

interface AudioSettings {
  quality: 'low' | 'medium' | 'high';
  format: 'mp3' | 'wav' | 'ogg';
  enableTranscription: boolean;
  enableWaveform: boolean;
  enableNoiseReduction: boolean;
  enableEchoCancellation: boolean;
  maxDuration: number; // in seconds
  autoPlay: boolean;
  volume: number;
  // Enhanced features
  enableAnalytics: boolean;
  enableAccessibility: boolean;
  defaultLanguage: string;
  autoGenerateCaptions: boolean;
  enableAudioDescription: boolean;
}

interface GenericVoiceMessagesProps {
  messages: VoiceMessage[];
  currentUser: { id: string; name: string; avatar?: string };
  onSendVoiceMessage?: (audioBlob: Blob, duration: number) => void;
  onDeleteVoiceMessage?: (messageId: string) => void;
  onTranscribeMessage?: (messageId: string) => void;
  onDownloadMessage?: (messageId: string) => void;
  onShareMessage?: (messageId: string) => void;
  onViewAnalytics?: (messageId: string) => void;
  onUpdateAccessibility?: (messageId: string, accessibility: VoiceMessage['accessibility']) => void;
  settings: AudioSettings;
  onUpdateSettings?: (settings: AudioSettings) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableRecording?: boolean;
  enableTranscription?: boolean;
  enableWaveform?: boolean;
  enablePlayback?: boolean;
  enableDownload?: boolean;
  enableSharing?: boolean;
  enableAnalytics?: boolean;
  enableAccessibility?: boolean;
}

export default function GenericVoiceMessages({
  messages,
  currentUser,
  onSendVoiceMessage,
  onDeleteVoiceMessage,
  onTranscribeMessage,
  onDownloadMessage,
  onShareMessage,
  onViewAnalytics,
  onUpdateAccessibility,
  settings,
  onUpdateSettings,
  className = '',
  theme = 'default',
  size = 'md',
  enableRecording = true,
  enableTranscription = true,
  enableWaveform = true,
  enablePlayback = true,
  enableDownload = true,
  enableSharing = true,
  enableAnalytics = true,
  enableAccessibility = true
}: GenericVoiceMessagesProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<VoiceMessage | null>(null);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAccessibility, setShowAccessibility] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout>();
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  // Initialize audio context for level monitoring
  useEffect(() => {
    if (isRecording) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, [isRecording]);

  // Handle recording start
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: settings.enableEchoCancellation,
          noiseSuppression: settings.enableNoiseReduction,
          sampleRate: settings.quality === 'high' ? 48000 : settings.quality === 'medium' ? 44100 : 22050
        } 
      });
      
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      // Set up audio level monitoring
      if (audioContextRef.current) {
        const source = audioContextRef.current.createMediaStreamSource(stream);
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        source.connect(analyserRef.current);
        
        const monitorLevel = () => {
          if (analyserRef.current) {
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
            setAudioLevel(average);
            animationFrameRef.current = requestAnimationFrame(monitorLevel);
          }
        };
        monitorLevel();
      }

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: `audio/${settings.format}` 
        });
        onSendVoiceMessage?.(audioBlob, recordingDuration);
        setIsRecording(false);
        setRecordingDuration(0);
        setAudioLevel(0);
        
        // Clean up
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      // Start duration timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          if (prev >= settings.maxDuration) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  // Handle recording stop
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      clearInterval(recordingIntervalRef.current);
    }
  };

  // Handle playback
  const handlePlayback = (message: VoiceMessage) => {
    if (isPlaying === message.id) {
      // Pause current playback
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(null);
      }
    } else {
      // Stop any current playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      
      // Start new playback
      const audio = new Audio(message.audioUrl);
      audioRef.current = audio;
      
      audio.addEventListener('loadedmetadata', () => {
        setPlaybackDuration(audio.duration);
      });
      
      audio.addEventListener('timeupdate', () => {
        setPlaybackPosition(audio.currentTime);
      });
      
      audio.addEventListener('ended', () => {
        setIsPlaying(null);
        setPlaybackPosition(0);
      });
      
      audio.play();
      setIsPlaying(message.id);
    }
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get quality color
  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  // Get waveform visualization
  const renderWaveform = (waveform: number[], isPlaying: boolean) => {
    return (
      <div className="flex items-center space-x-1 h-8">
        {waveform.map((amplitude, index) => (
          <div
            key={index}
            className={cn(
              'w-1 bg-muted-foreground/30 rounded-full transition-all duration-100',
              isPlaying && 'bg-primary'
            )}
            style={{ height: `${Math.max(4, amplitude * 100)}%` }}
          />
        ))}
      </div>
    );
  };

  // Analytics functions
  const handleViewAnalytics = (message: VoiceMessage) => {
    setSelectedMessage(message);
    setShowAnalytics(true);
    onViewAnalytics?.(message.id);
  };

  const handleUpdateAnalytics = (messageId: string, analytics: VoiceMessage['analytics']) => {
    // In a real implementation, this would update the analytics in the database
    console.log('Update analytics:', messageId, analytics);
  };

  // Accessibility functions
  const handleUpdateAccessibility = (message: VoiceMessage, accessibility: VoiceMessage['accessibility']) => {
    setSelectedMessage(message);
    setShowAccessibility(true);
    onUpdateAccessibility?.(message.id, accessibility);
  };

  const getAccessibilityIcon = (feature: string) => {
    switch (feature) {
      case 'hasTranscript': return <FileAudio className="w-4 h-4" />;
      case 'hasCaptions': return <Captions className="w-4 h-4" />;
      case 'hasAudioDescription': return <Volume1 className="w-4 h-4" />;
      case 'language': return <Languages className="w-4 h-4" />;
      default: return <Accessibility className="w-4 h-4" />;
    }
  };

  const getReadingLevelColor = (level?: string) => {
    switch (level) {
      case 'basic': return 'text-green-600 bg-green-50';
      case 'intermediate': return 'text-yellow-600 bg-yellow-50';
      case 'advanced': return 'text-red-600 bg-red-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  return (
    <div className={cn(
      'flex flex-col',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <Mic className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-semibold text-card-foreground">Voice Messages</h3>
            <p className="text-sm text-muted-foreground">{messages.length} voice messages</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Recording Controls */}
      {enableRecording && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-center space-x-4">
            {!isRecording ? (
              <Button
                onClick={startRecording}
                variant="destructive"
                className="flex items-center space-x-2"
              >
                <Mic className="w-4 h-4" />
                <span>Start Recording</span>
              </Button>
            ) : (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center animate-pulse">
                    <Mic className="w-4 h-4 text-destructive-foreground" />
                  </div>
                  <span className="text-sm font-medium text-card-foreground">
                    {formatDuration(recordingDuration)}
                  </span>
                </div>
                
                {/* Audio Level Indicator */}
                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-100"
                      style={{ width: `${audioLevel}%` }}
                    />
                  </div>
                </div>
                
                <Button
                  onClick={stopRecording}
                  variant="destructive"
                  className="flex items-center space-x-2"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop</span>
                </Button>
              </div>
            )}
          </div>
          
          {isRecording && (
            <div className="mt-3 text-center">
              <p className="text-sm text-muted-foreground">
                Recording... Max duration: {formatDuration(settings.maxDuration)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Mic className="w-12 h-12 mx-auto mb-4 opacity-50 text-primary" />
              <p className="text-card-foreground">No voice messages yet</p>
              <p className="text-sm">Start recording to send your first voice message</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex space-x-3 p-3 rounded-lg border shadow-soft',
                message.userId === currentUser.id 
                  ? 'bg-primary/10 border-primary/20 ml-8' 
                  : 'bg-muted/50 border-border mr-8'
              )}
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs font-medium text-primary-foreground">
                {message.userName.charAt(0).toUpperCase()}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-card-foreground">{message.userName}</span>
                    <Badge 
                      variant="secondary" 
                      className={cn('text-xs', getQualityColor(message.quality))}
                    >
                      {message.quality}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDuration(message.duration)}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                {/* Waveform */}
                {enableWaveform && message.waveform && (
                  <div className="mb-2">
                    {renderWaveform(message.waveform, isPlaying === message.id)}
                  </div>
                )}
                
                {/* Playback Controls */}
                {enablePlayback && (
                  <div className="flex items-center space-x-2 mb-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePlayback(message)}
                      className="flex items-center space-x-1"
                    >
                      {isPlaying === message.id ? (
                        <Pause className="w-3 h-3" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                      <span className="text-xs">
                        {isPlaying === message.id ? 'Pause' : 'Play'}
                      </span>
                    </Button>
                    
                    {/* Progress Bar */}
                    {isPlaying === message.id && (
                      <div className="flex-1">
                        <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 transition-all duration-100"
                            style={{ 
                              width: `${playbackDuration > 0 ? (playbackPosition / playbackDuration) * 100 : 0}%` 
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Transcription */}
                {enableTranscription && message.transcription && (
                  <div className="text-sm text-muted-foreground bg-card p-2 rounded border border-border">
                    <p className="font-medium mb-1 text-card-foreground">Transcription:</p>
                    <p>{message.transcription}</p>
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex items-center space-x-2 mt-2">
                  {enableTranscription && !message.isTranscribed && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onTranscribeMessage?.(message.id)}
                      className="text-xs"
                    >
                      <FileAudio className="w-3 h-3 mr-1" />
                      Transcribe
                    </Button>
                  )}
                  
                  {enableAnalytics && message.analytics && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleViewAnalytics(message)}
                      className="text-xs"
                    >
                      <BarChart3 className="w-3 h-3 mr-1" />
                      Analytics
                    </Button>
                  )}
                  
                  {enableAccessibility && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleUpdateAccessibility(message, message.accessibility || {})}
                      className="text-xs"
                    >
                      <Accessibility className="w-3 h-3 mr-1" />
                      Accessibility
                    </Button>
                  )}
                  
                  {enableDownload && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDownloadMessage?.(message.id)}
                      className="text-xs"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  )}
                  
                  {enableSharing && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onShareMessage?.(message.id)}
                      className="text-xs"
                    >
                      <Share2 className="w-3 h-3 mr-1" />
                      Share
                    </Button>
                  )}
                  
                  {message.userId === currentUser.id && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDeleteVoiceMessage?.(message.id)}
                      className="text-xs text-red-600"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <h4 className="font-semibold text-card-foreground">Audio Settings</h4>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block text-card-foreground">Quality</label>
              <select
                value={settings.quality}
                onChange={(e) => onUpdateSettings?.({
                  ...settings,
                  quality: e.target.value as any
                })}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="low">Low (22kHz)</option>
                <option value="medium">Medium (44kHz)</option>
                <option value="high">High (48kHz)</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block text-card-foreground">Format</label>
              <select
                value={settings.format}
                onChange={(e) => onUpdateSettings?.({
                  ...settings,
                  format: e.target.value as any
                })}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="mp3">MP3</option>
                <option value="wav">WAV</option>
                <option value="ogg">OGG</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block text-card-foreground">Max Duration (seconds)</label>
              <input
                type="number"
                value={settings.maxDuration}
                onChange={(e) => onUpdateSettings?.({
                  ...settings,
                  maxDuration: parseInt(e.target.value)
                })}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
                min="10"
                max="300"
              />
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={settings.enableTranscription}
                  onChange={(e) => onUpdateSettings?.({
                    ...settings,
                    enableTranscription: e.target.checked
                  })}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Enable Transcription</span>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={settings.enableWaveform}
                  onChange={(e) => onUpdateSettings?.({
                    ...settings,
                    enableWaveform: e.target.checked
                  })}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Show Waveform</span>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={settings.enableNoiseReduction}
                  onChange={(e) => onUpdateSettings?.({
                    ...settings,
                    enableNoiseReduction: e.target.checked
                  })}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Noise Reduction</span>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={settings.enableEchoCancellation}
                  onChange={(e) => onUpdateSettings?.({
                    ...settings,
                    enableEchoCancellation: e.target.checked
                  })}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm">Echo Cancellation</span>
              </label>
            </div>
          </div>
        </div>
      )}
      
      {/* Analytics Modal */}
      {showAnalytics && selectedMessage && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Voice Message Analytics</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAnalytics(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{selectedMessage.analytics?.playCount || 0}</div>
                <div className="text-sm text-muted-foreground">Plays</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{selectedMessage.analytics?.downloadCount || 0}</div>
                <div className="text-sm text-muted-foreground">Downloads</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{selectedMessage.analytics?.shareCount || 0}</div>
                <div className="text-sm text-muted-foreground">Shares</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {selectedMessage.analytics?.transcriptionAccuracy ? `${Math.round(selectedMessage.analytics.transcriptionAccuracy)}%` : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Accuracy</div>
              </div>
            </div>
            {selectedMessage.analytics?.listeningTime && (
              <div className="text-center">
                <div className="text-lg font-semibold text-card-foreground">
                  {formatDuration(selectedMessage.analytics.listeningTime)}
                </div>
                <div className="text-sm text-muted-foreground">Total Listening Time</div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Accessibility Modal */}
      {showAccessibility && selectedMessage && (
        <div className="absolute top-16 right-4 w-80 bg-card border border-border rounded-lg shadow-large z-50">
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-card-foreground">Accessibility Settings</h4>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAccessibility(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-4">
            <div className="space-y-3">
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={selectedMessage.accessibility?.hasTranscript || false}
                  onChange={(e) => {
                    const updatedAccessibility = {
                      ...selectedMessage.accessibility,
                      hasTranscript: e.target.checked
                    };
                    handleUpdateAccessibility(selectedMessage, updatedAccessibility);
                  }}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <div className="flex items-center space-x-2">
                  {getAccessibilityIcon('hasTranscript')}
                  <span className="text-sm">Has Transcript</span>
                </div>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={selectedMessage.accessibility?.hasCaptions || false}
                  onChange={(e) => {
                    const updatedAccessibility = {
                      ...selectedMessage.accessibility,
                      hasCaptions: e.target.checked
                    };
                    handleUpdateAccessibility(selectedMessage, updatedAccessibility);
                  }}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <div className="flex items-center space-x-2">
                  {getAccessibilityIcon('hasCaptions')}
                  <span className="text-sm">Has Captions</span>
                </div>
              </label>
              
              <label className="flex items-center space-x-2 text-card-foreground">
                <input
                  type="checkbox"
                  checked={selectedMessage.accessibility?.hasAudioDescription || false}
                  onChange={(e) => {
                    const updatedAccessibility = {
                      ...selectedMessage.accessibility,
                      hasAudioDescription: e.target.checked
                    };
                    handleUpdateAccessibility(selectedMessage, updatedAccessibility);
                  }}
                  className="rounded border-input text-primary focus:ring-primary"
                />
                <div className="flex items-center space-x-2">
                  {getAccessibilityIcon('hasAudioDescription')}
                  <span className="text-sm">Audio Description</span>
                </div>
              </label>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Language</label>
              <select
                value={selectedMessage.accessibility?.language || 'en'}
                onChange={(e) => {
                  const updatedAccessibility = {
                    ...selectedMessage.accessibility,
                    language: e.target.value
                  };
                  handleUpdateAccessibility(selectedMessage, updatedAccessibility);
                }}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="ru">Russian</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="zh">Chinese</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-card-foreground">Reading Level</label>
              <select
                value={selectedMessage.accessibility?.readingLevel || 'intermediate'}
                onChange={(e) => {
                  const updatedAccessibility = {
                    ...selectedMessage.accessibility,
                    readingLevel: e.target.value as 'basic' | 'intermediate' | 'advanced'
                  };
                  handleUpdateAccessibility(selectedMessage, updatedAccessibility);
                }}
                className="w-full px-3 py-2 border border-input bg-background rounded text-sm text-card-foreground"
              >
                <option value="basic">Basic</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
