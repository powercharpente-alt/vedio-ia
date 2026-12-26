import React, { useEffect, useRef, useState } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Type, 
  Music, 
  Sparkles, 
  Download, 
  Maximize2, 
  Volume2, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Palette
} from 'lucide-react';
import { 
  VideoProject, 
  VideoClip, 
  TextOverlay, 
  AudioTrack, 
  AspectRatio, 
  SupportedLanguage 
} from '../../types';
import { translations } from '../../i18n/translations';
import { videoRenderer } from '../../services/videoRenderer';
import { audioEngine } from '../../services/audioEngine';
import { Timeline } from './Timeline';
import { MediaPickerModal } from './MediaPickerModal';
import { TextOverlayModal } from './TextOverlayModal';
import { AudioModal } from './AudioModal';
import { ExportModal } from './ExportModal';

interface VideoEditorViewProps {
  language: SupportedLanguage;
  project: VideoProject;
  onSaveProject: (updated: VideoProject) => void;
  onBackToHome: () => void;
}

export const VideoEditorView: React.FC<VideoEditorViewProps> = ({
  language,
  project,
  onSaveProject,
  onBackToHome,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());

  // Project State
  const [title, setTitle] = useState(project.title);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(project.aspectRatio || '9:16');
  const [clips, setClips] = useState<VideoClip[]>(project.clips || []);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>(project.textOverlays || []);
  const [audioTrack, setAudioTrack] = useState<AudioTrack | null>(project.audioTrack || null);
  const [clipsVolume, setClipsVolume] = useState<number>(100);

  // Playback State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);

  // Modals
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportedBlob, setExportedBlob] = useState<Blob | null>(null);

  // Calculate total project duration
  const totalDuration = clips.reduce((sum, c) => sum + (c.duration || 3), 0);

  // Keep project updated in parent storage
  useEffect(() => {
    onSaveProject({
      ...project,
      title,
      aspectRatio,
      clips,
      textOverlays,
      audioTrack,
      totalDuration,
      thumbnailUrl: clips.length > 0 ? (clips[0].thumbnailUrl || clips[0].url) : undefined,
    });
  }, [title, aspectRatio, clips, textOverlays, audioTrack, totalDuration]);

  // Adjust canvas size to match aspect ratio
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dims = videoRenderer.getAspectRatioDimensions(aspectRatio, 720);
    canvas.width = dims.width;
    canvas.height = dims.height;
    videoRenderer.renderFrame({
      canvas,
      currentTime,
      clips,
      textOverlays,
      aspectRatio,
    });
  }, [aspectRatio, clips, textOverlays]);

  // Main playback animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      audioEngine.stopMusic();
      return;
    }

    // Start audio if configured
    if (audioTrack) {
      audioEngine.playMusic(audioTrack.genre || 'upbeat', audioTrack.url);
      audioEngine.setMusicVolume(audioTrack.volume ?? 80);
    }

    lastTimeRef.current = performance.now();

    const loop = (now: number) => {
      const deltaSec = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setCurrentTime((prev) => {
        const nextTime = prev + deltaSec;
        if (nextTime >= totalDuration && totalDuration > 0) {
          setIsPlaying(false);
          audioEngine.stopMusic();
          return 0; // loop or reset
        }
        return nextTime;
      });

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      audioEngine.stopMusic();
    };
  }, [isPlaying, totalDuration, audioTrack]);

  // Re-render frame whenever currentTime changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    videoRenderer.renderFrame({
      canvas,
      currentTime,
      clips,
      textOverlays,
      aspectRatio,
    });
  }, [currentTime, clips, textOverlays, aspectRatio]);

  const togglePlay = () => {
    if (clips.length === 0) {
      setIsMediaPickerOpen(true);
      return;
    }
    audioEngine.playSoundEffect('click');
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
  };

  const handleUpdateClip = (updated: VideoClip) => {
    setClips((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteClip = (id: string) => {
    setClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedClipId === id) setSelectedClipId(null);
  };

  const handleMoveClip = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= clips.length) return;
    const newClips = [...clips];
    const temp = newClips[index];
    newClips[index] = newClips[targetIndex];
    newClips[targetIndex] = temp;
    setClips(newClips);
    audioEngine.playSoundEffect('click');
  };

  const handleExport = async () => {
    if (clips.length === 0) return;
    setIsPlaying(false);
    audioEngine.stopMusic();
    setIsExportModalOpen(true);
    setIsExporting(true);
    setExportProgress(0);

    try {
      const blob = await videoRenderer.exportVideo(
        clips,
        textOverlays,
        aspectRatio,
        (pct) => setExportProgress(pct)
      );
      setExportedBlob(blob);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Compute container dimensions for canvas preview
  const getPreviewContainerStyle = () => {
    if (aspectRatio === '9:16') {
      return 'aspect-[9/16] max-h-[50vh] sm:max-h-[55vh]';
    }
    if (aspectRatio === '16:9') {
      return 'aspect-[16/9] w-full max-w-xl';
    }
    return 'aspect-square max-h-[46vh] sm:max-h-[50vh]';
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-950 text-white select-none">
      {/* Top Header Bar */}
      <div className="sticky top-0 z-30 bg-neutral-900/90 backdrop-blur-md border-b border-white/10 px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsPlaying(false);
              audioEngine.stopMusic();
              onBackToHome();
            }}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white"
            title={t.back}
          >
            {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>

          {/* Editable Title */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-purple-500 max-w-[140px] sm:max-w-[240px] truncate"
            placeholder={t.editorTitle}
          />
        </div>

        {/* Aspect Ratio Switcher (9:16, 16:9, 1:1) */}
        <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-0.5 text-xs font-semibold">
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setAspectRatio('9:16');
            }}
            className={`px-2 py-1 rounded-lg transition-all ${
              aspectRatio === '9:16'
                ? 'bg-purple-600 text-white font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Vertical TikTok / Reels (9:16)"
          >
            9:16
          </button>
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setAspectRatio('1:1');
            }}
            className={`px-2 py-1 rounded-lg transition-all ${
              aspectRatio === '1:1'
                ? 'bg-purple-600 text-white font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Square Instagram (1:1)"
          >
            1:1
          </button>
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setAspectRatio('16:9');
            }}
            className={`px-2 py-1 rounded-lg transition-all ${
              aspectRatio === '16:9'
                ? 'bg-purple-600 text-white font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Landscape YouTube (16:9)"
          >
            16:9
          </button>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExport}
          disabled={clips.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-extrabold shadow-md shadow-purple-600/30 active:scale-95 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.export}</span>
        </button>
      </div>

      {/* Main Preview Center Stage */}
      <div className="flex-1 flex flex-col items-center justify-center p-3 relative overflow-hidden bg-neutral-950/60">
        <div className={`relative ${getPreviewContainerStyle()} rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/10 flex items-center justify-center`}>
          <canvas
            ref={canvasRef}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
          />

          {/* Floating Big Play/Pause Touch Overlay */}
          {!isPlaying && clips.length > 0 && (
            <div
              onClick={togglePlay}
              className="absolute inset-0 bg-black/25 flex items-center justify-center cursor-pointer transition-opacity"
            >
              <div className="w-14 h-14 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-xl backdrop-blur-md transform hover:scale-105 active:scale-95 transition-transform">
                <Play className="w-7 h-7 fill-white ltr:translate-x-0.5 rtl:-translate-x-0.5" />
              </div>
            </div>
          )}

          {/* Quick Floating Reset Button */}
          <button
            onClick={() => {
              setCurrentTime(0);
              setIsPlaying(false);
              audioEngine.playSoundEffect('click');
            }}
            className="absolute top-3 end-3 p-1.5 rounded-full bg-black/60 backdrop-blur-md text-neutral-300 hover:text-white border border-white/10"
            title="Reset to beginning"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Toolbar Above Timeline */}
        <div className="w-full max-w-lg mt-3 flex items-center justify-around gap-2 px-2">
          {/* Add Media */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setIsMediaPickerOpen(true);
            }}
            className="flex-1 py-2 px-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 flex items-center justify-center gap-1.5 text-xs font-bold text-white active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 text-purple-400" />
            <span>{t.addMedia}</span>
          </button>

          {/* Add Text */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setIsTextModalOpen(true);
            }}
            className="flex-1 py-2 px-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 flex items-center justify-center gap-1.5 text-xs font-bold text-white active:scale-95 transition-all"
          >
            <Type className="w-4 h-4 text-indigo-400" />
            <span>{t.text}</span>
          </button>

          {/* Music */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setIsAudioModalOpen(true);
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold active:scale-95 transition-all ${
              audioTrack
                ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                : 'bg-neutral-900 hover:bg-neutral-800 border-white/10 text-white'
            }`}
          >
            <Music className="w-4 h-4 text-pink-400" />
            <span>{t.music}</span>
          </button>

          {/* Filters */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              setIsFilterModalOpen((prev) => !prev);
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold active:scale-95 transition-all ${
              isFilterModalOpen
                ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                : 'bg-neutral-900 hover:bg-neutral-800 border-white/10 text-white'
            }`}
          >
            <Palette className="w-4 h-4 text-amber-400" />
            <span>{t.filters}</span>
          </button>
        </div>

        {/* Filters Quick Dropdown Panel */}
        {isFilterModalOpen && (
          <div className="w-full max-w-lg mt-2 p-2.5 rounded-2xl bg-neutral-900 border border-white/10 flex items-center justify-around gap-2 animate-fadeIn text-xs">
            {(['none', 'vibrant', 'cinematic', 'warm', 'bw'] as const).map((flt) => (
              <button
                key={flt}
                onClick={() => {
                  audioEngine.playSoundEffect('click');
                  // Apply to all clips or selected clip
                  if (selectedClipId) {
                    setClips((prev) =>
                      prev.map((c) => (c.id === selectedClipId ? { ...c, filter: flt } : c))
                    );
                  } else {
                    setClips((prev) => prev.map((c) => ({ ...c, filter: flt })));
                  }
                }}
                className="py-1 px-2.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-200 hover:text-white font-semibold capitalize"
              >
                {flt === 'none' ? (language === 'ar' ? 'طبيعي' : 'Normal') : flt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Timeline & Track Controls */}
      <Timeline
        language={language}
        clips={clips}
        textOverlays={textOverlays}
        currentTime={currentTime}
        totalDuration={totalDuration}
        selectedClipId={selectedClipId}
        onSelectClip={setSelectedClipId}
        onSeek={handleSeek}
        onUpdateClip={handleUpdateClip}
        onDeleteClip={handleDeleteClip}
        onMoveClip={handleMoveClip}
        onOpenAddMedia={() => setIsMediaPickerOpen(true)}
      />

      {/* Modals */}
      <MediaPickerModal
        language={language}
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onAddClips={(newClips) => setClips((prev) => [...prev, ...newClips])}
      />

      <TextOverlayModal
        language={language}
        isOpen={isTextModalOpen}
        onClose={() => setIsTextModalOpen(false)}
        videoDuration={totalDuration}
        onSaveText={(newOverlay) => setTextOverlays((prev) => [...prev, newOverlay])}
      />

      <AudioModal
        language={language}
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        currentAudio={audioTrack}
        clipsVolume={clipsVolume}
        onSelectAudio={setAudioTrack}
        onChangeClipsVolume={setClipsVolume}
      />

      <ExportModal
        language={language}
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        isExporting={isExporting}
        progress={exportProgress}
        exportedBlob={exportedBlob}
        videoTitle={title}
      />
    </div>
  );
};
