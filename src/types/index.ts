export type AspectRatio = '9:16' | '16:9' | '1:1';

export type ClipType = 'image' | 'video' | 'color';

export type TransitionType = 'none' | 'fade' | 'zoom' | 'slide';

export interface VideoClip {
  id: string;
  type: ClipType;
  url: string;
  thumbnailUrl?: string;
  title: string;
  duration: number; // in seconds (e.g. 3.5)
  startTime?: number; // trim start
  volume: number; // 0 to 100
  transition?: TransitionType;
  filter?: string; // 'none' | 'vibrant' | 'cinematic' | 'bw' | 'vintage' | 'warm'
}

export interface TextOverlay {
  id: string;
  text: string;
  startTime: number;
  duration: number;
  x: number; // 0 to 100%
  y: number; // 0 to 100%
  fontSize: number; // e.g. 24
  color: string;
  backgroundColor?: string;
  animation?: 'fade' | 'pop' | 'typewriter' | 'none';
  fontFamily?: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist?: string;
  url?: string;
  type: 'preset' | 'upload' | 'synthesized';
  genre?: 'upbeat' | 'chill' | 'cinematic' | 'energetic' | 'ambient';
  duration: number;
  volume: number; // 0 to 100
}

export interface VideoProject {
  id: string;
  title: string;
  description?: string;
  aspectRatio: AspectRatio;
  clips: VideoClip[];
  textOverlays: TextOverlay[];
  audioTrack: AudioTrack | null;
  createdAt: number;
  updatedAt: number;
  thumbnailUrl?: string;
  totalDuration?: number;
}

export interface ScriptScene {
  id: string;
  title: string;
  duration: number;
  visualDescription: string;
  overlayText: string;
  narrationText: string;
  transition: TransitionType;
  colorMood?: string;
  soundEffect?: string;
  selectedImageUrl?: string;
}

export type SupportedLanguage = 'ar' | 'en' | 'fr';

export type ActiveTab = 'home' | 'editor' | 'text-to-video' | 'photos-to-video' | 'photo-editor';
