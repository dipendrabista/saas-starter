/**
 * Advanced Tour Overlay Component
 * 
 * Enhanced tour overlay with voice-over, animations, and interactive elements
 */

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  Play, 
  Pause, 
  SkipForward, 
  Volume2, 
  VolumeX,
  Settings,
  Accessibility,
  Zap,
  Target,
  Clock,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  X,
  RotateCcw,
  Mic,
  MicOff
} from 'lucide-react';

interface AdvancedTour {
  id: string;
  name: string;
  description: string;
  target: string;
  content: TourContent[];
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  isActive: boolean;
  order: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number;
  prerequisites: string[];
  voiceOver?: VoiceOverConfig;
  animations: AnimationConfig[];
  interactiveElements: InteractiveElement[];
  accessibility: AccessibilityConfig;
}

interface TourContent {
  id: string;
  title: string;
  description: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'interactive' | 'quiz';
  media?: string;
  order: number;
  duration?: number;
}

interface VoiceOverConfig {
  enabled: boolean;
  voice: 'male' | 'female' | 'neutral';
  speed: number;
  language: string;
  autoPlay: boolean;
  transcript: string;
}

interface AnimationConfig {
  id: string;
  type: 'fade' | 'slide' | 'zoom' | 'bounce' | 'pulse' | 'shake' | 'highlight';
  duration: number;
  delay: number;
  easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
  direction?: 'up' | 'down' | 'left' | 'right';
  intensity?: number;
}

interface InteractiveElement {
  id: string;
  type: 'button' | 'input' | 'select' | 'checkbox' | 'radio' | 'slider' | 'hotspot';
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
  validation?: ValidationRule[];
  action?: string;
}

interface ValidationRule {
  type: 'required' | 'email' | 'minLength' | 'maxLength' | 'pattern';
  value?: any;
  message: string;
}

interface AccessibilityConfig {
  highContrast: boolean;
  largeText: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  reducedMotion: boolean;
  colorBlindSupport: boolean;
}

interface AdvancedTourOverlayProps {
  tour: AdvancedTour;
  currentStep: number;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
  onComplete: () => void;
  onClose: () => void;
  isVisible: boolean;
}

export function AdvancedTourOverlay({
  tour,
  currentStep,
  onNext,
  onPrevious,
  onSkip,
  onComplete,
  onClose,
  isVisible
}: AdvancedTourOverlayProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [accessibilitySettings, setAccessibilitySettings] = useState(tour.accessibility);
  const [interactionData, setInteractionData] = useState<Record<string, any>>({});
  const [startTime, setStartTime] = useState<Date>(new Date());
  const overlayRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentContent = tour.content[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tour.content.length - 1;
  const progress = ((currentStep + 1) / tour.content.length) * 100;

  useEffect(() => {
    if (isVisible) {
      setStartTime(new Date());
      applyAnimations();
    }
  }, [isVisible, currentStep]);

  const applyAnimations = () => {
    if (!overlayRef.current) return;

    tour.animations.forEach((animation) => {
      const element = overlayRef.current;
      if (!element) return;

      setTimeout(() => {
        element.style.transition = `all ${animation.duration}ms ${animation.easing}`;
        
        switch (animation.type) {
          case 'fade':
            element.style.opacity = '0';
            setTimeout(() => element.style.opacity = '1', 100);
            break;
          case 'slide':
            const direction = animation.direction || 'up';
            const slideDistance = direction === 'up' ? '-20px' : 
                                direction === 'down' ? '20px' :
                                direction === 'left' ? '-20px' : '20px';
            element.style.transform = `translate${direction === 'up' || direction === 'down' ? 'Y' : 'X'}(${slideDistance})`;
            setTimeout(() => element.style.transform = 'translate(0)', 100);
            break;
          case 'zoom':
            element.style.transform = 'scale(0.8)';
            setTimeout(() => element.style.transform = 'scale(1)', 100);
            break;
          case 'pulse':
            element.style.animation = `pulse ${animation.duration}ms ${animation.easing}`;
            break;
          case 'highlight':
            element.style.boxShadow = `0 0 20px rgba(59, 130, 246, ${animation.intensity || 0.5})`;
            break;
        }
      }, animation.delay);
    });
  };

  const handleVoiceOver = () => {
    if (tour.voiceOver?.enabled) {
      if (isPlaying) {
        // Stop voice over
        if (audioRef.current) {
          audioRef.current.pause();
        }
        setIsPlaying(false);
      } else {
        // Start voice over
        if (audioRef.current) {
          audioRef.current.play();
        }
        setIsPlaying(true);
      }
    }
  };

  const handleInteraction = (elementId: string, action: string, data?: any) => {
    setInteractionData(prev => ({
      ...prev,
      [elementId]: { action, data, timestamp: new Date() }
    }));
  };

  const handleAccessibilityToggle = (setting: keyof AccessibilityConfig) => {
    setAccessibilitySettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getPositionClasses = () => {
    switch (tour.position) {
      case 'top': return 'top-4 left-1/2 transform -translate-x-1/2';
      case 'bottom': return 'bottom-4 left-1/2 transform -translate-x-1/2';
      case 'left': return 'left-4 top-1/2 transform -translate-y-1/2';
      case 'right': return 'right-4 top-1/2 transform -translate-y-1/2';
      case 'center': return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2';
      default: return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2';
    }
  };

  if (!isVisible || !currentContent) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50" />
      
      {/* Tour Overlay */}
      <div
        ref={overlayRef}
        className={`fixed z-50 max-w-md w-full mx-4 ${getPositionClasses()}`}
        style={{
          fontSize: accessibilitySettings.largeText ? '18px' : '16px',
          filter: accessibilitySettings.highContrast ? 'contrast(1.5)' : 'none'
        }}
      >
        <Card className="shadow-2xl border-2 border-blue-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">{tour.name}</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={getDifficultyColor(tour.difficulty)}>
                  {tour.difficulty}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowSettings(!showSettings)}
                >
                  <Settings className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Step {currentStep + 1} of {tour.content.length}</span>
                <span className="text-gray-500">{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Current Step Content */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">{currentContent.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {currentContent.description}
                </p>
                
                {/* Content based on type */}
                {currentContent.type === 'text' && (
                  <div className="prose dark:prose-invert max-w-none">
                    <p>{currentContent.content}</p>
                  </div>
                )}
                
                {currentContent.type === 'image' && currentContent.media && (
                  <div className="text-center">
                    <img 
                      src={currentContent.media} 
                      alt={currentContent.title}
                      className="max-w-full h-auto rounded-lg shadow-lg"
                    />
                  </div>
                )}
                
                {currentContent.type === 'video' && currentContent.media && (
                  <div className="text-center">
                    <video 
                      src={currentContent.media}
                      controls
                      className="max-w-full h-auto rounded-lg shadow-lg"
                    />
                  </div>
                )}
                
                {currentContent.type === 'interactive' && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {currentContent.content}
                    </p>
                    {/* Interactive elements would be rendered here */}
                  </div>
                )}
              </div>

              {/* Voice Over Controls */}
              {tour.voiceOver?.enabled && (
                <div className="flex items-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleVoiceOver}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsMuted(!isMuted)}
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Voice Over: {tour.voiceOver.voice} ({tour.voiceOver.speed}x speed)
                  </span>
                </div>
              )}

              {/* Interactive Elements */}
              {tour.interactiveElements.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300">
                    Try it out:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {tour.interactiveElements.map((element) => (
                      <Button
                        key={element.id}
                        size="sm"
                        variant="outline"
                        onClick={() => handleInteraction(element.id, 'click')}
                      >
                        {element.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center space-x-2">
                {!isFirstStep && (
                  <Button
                    variant="outline"
                    onClick={onPrevious}
                    disabled={accessibilitySettings.reducedMotion}
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={onSkip}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <SkipForward className="h-4 w-4 mr-1" />
                  Skip
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  onClick={() => window.location.reload()}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Restart
                </Button>
                {isLastStep ? (
                  <Button
                    onClick={onComplete}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                ) : (
                  <Button
                    onClick={onNext}
                  >
                    Next
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="mt-4 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Accessibility className="h-5 w-5" />
                <span>Accessibility Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="highContrast"
                    checked={accessibilitySettings.highContrast}
                    onChange={() => handleAccessibilityToggle('highContrast')}
                    className="rounded"
                  />
                  <label htmlFor="highContrast" className="text-sm">High Contrast</label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="largeText"
                    checked={accessibilitySettings.largeText}
                    onChange={() => handleAccessibilityToggle('largeText')}
                    className="rounded"
                  />
                  <label htmlFor="largeText" className="text-sm">Large Text</label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="screenReader"
                    checked={accessibilitySettings.screenReader}
                    onChange={() => handleAccessibilityToggle('screenReader')}
                    className="rounded"
                  />
                  <label htmlFor="screenReader" className="text-sm">Screen Reader</label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="reducedMotion"
                    checked={accessibilitySettings.reducedMotion}
                    onChange={() => handleAccessibilityToggle('reducedMotion')}
                    className="rounded"
                  />
                  <label htmlFor="reducedMotion" className="text-sm">Reduced Motion</label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Hidden Audio Element */}
      {tour.voiceOver?.enabled && (
        <audio
          ref={audioRef}
          src={`/api/tts?text=${encodeURIComponent(tour.voiceOver.transcript)}&voice=${tour.voiceOver.voice}&speed=${tour.voiceOver.speed}`}
          onEnded={() => setIsPlaying(false)}
          muted={isMuted}
        />
      )}
    </>
  );
}
