import React from 'react';
import { 
  Plus, 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  Minus, 
  Sparkles,
  Sliders,
  Film
} from 'lucide-react';
import { VideoClip, TextOverlay, SupportedLanguage } from '../../types';
import { translations } from '../../i18n/translations';
import { audioEngine } from '../../services/audioEngine';

interface TimelineProps {
  language: SupportedLanguage;
  clips: VideoClip[];
  textOverlays: TextOverlay[];
  currentTime: number;
  totalDuration: number;
  selectedClipId: string | null;
  onSelectClip: (id: string | null) => void;
  onSeek: (time: number) => void;
  onUpdateClip: (clip: VideoClip) => void;
  onDeleteClip: (id: string) => void;
  onMoveClip: (index: number, direction: 'left' | 'right') => void;
  onOpenAddMedia: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  language,
  clips,
  textOverlays,
  currentTime,
  totalDuration,
  selectedClipId,
  onSelectClip,
  onSeek,
  onUpdateClip,
  onDeleteClip,
  onMoveClip,
  onOpenAddMedia,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';
  const selectedClip = clips.find((c) => c.id === selectedClipId);
  const selectedIndex = clips.findIndex((c) => c.id === selectedClipId);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = isRTL ? rect.right - e.clientX : e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = pct * (totalDuration || 1);
    onSeek(newTime);
  };

  return (
    <div className="w-full bg-neutral-900/90 border-t border-white/10 p-3 sm:p-4 space-y-3 select-none">
      {/* Time & Playhead Scrub Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
          <span className="text-white font-semibold">{formatTime(currentTime)}</span>
          <span className="text-neutral-500">/ {formatTime(totalDuration)}</span>
        </div>

        {/* Scrub Bar */}
        <div
          onClick={handleTimelineClick}
          className="relative h-6 flex items-center cursor-pointer group"
        >
          {/* Background track */}
          <div className="w-full h-2 rounded-full bg-neutral-800 overflow-hidden relative border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-pink-500 rounded-full"
              style={{
                width: `${totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0}%`,
              }}
            />
          </div>

          {/* Draggable Playhead Pin */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-md border-2 border-purple-600 group-hover:scale-125 transition-transform"
            style={{
              [isRTL ? 'right' : 'left']: `${totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
      </div>

      {/* Clip Reel Tracks */}
      <div className="relative">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          {clips.map((clip, idx) => {
            const isSelected = clip.id === selectedClipId;
            return (
              <div
                key={clip.id}
                onClick={() => {
                  audioEngine.playSoundEffect('click');
                  onSelectClip(isSelected ? null : clip.id);
                }}
                className={`relative flex-shrink-0 h-18 rounded-xl overflow-hidden cursor-pointer transition-all border-2 ${
                  isSelected
                    ? 'border-purple-500 shadow-lg shadow-purple-500/25 scale-[1.02]'
                    : 'border-white/10 hover:border-white/30 opacity-90 hover:opacity-100'
                }`}
                style={{
                  width: `${Math.max(75, Math.min(140, (clip.duration || 3) * 22))}px`,
                }}
              >
                {/* Thumbnail */}
                {clip.thumbnailUrl || clip.url ? (
                  <img
                    src={clip.thumbnailUrl || clip.url}
                    alt={clip.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-neutral-800 flex items-center justify-center">
                    <Film className="w-5 h-5 text-neutral-500" />
                  </div>
                )}

                {/* Duration Tag */}
                <div className="absolute bottom-1 end-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono font-bold text-white">
                  {clip.duration}s
                </div>

                {/* Index tag */}
                <div className="absolute top-1 start-1 px-1 rounded bg-black/60 text-[9px] font-bold text-neutral-300">
                  #{idx + 1}
                </div>

                {/* Transition Indicator */}
                {clip.transition && clip.transition !== 'none' && (
                  <div className="absolute top-1 end-1 px-1 rounded bg-purple-600/80 text-[9px] font-bold text-white flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Add Media Button inside track */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onOpenAddMedia();
            }}
            className="flex-shrink-0 h-18 w-18 rounded-xl border-2 border-dashed border-white/20 hover:border-purple-400 bg-white/5 hover:bg-purple-600/10 flex flex-col items-center justify-center gap-1 text-neutral-400 hover:text-white transition-all active:scale-95"
            title={t.addMedia}
          >
            <Plus className="w-5 h-5 text-purple-400" />
            <span className="text-[10px] font-semibold">{t.addMedia}</span>
          </button>
        </div>
      </div>

      {/* Selected Clip Quick Controls (Simpler than CapCut) */}
      {selectedClip && selectedIndex >= 0 && (
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2 animate-fadeIn text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white truncate max-w-[110px]">
              {selectedClip.title || `Clip #${selectedIndex + 1}`}
            </span>

            {/* Duration adjust */}
            <div className="flex items-center bg-black/40 rounded-lg p-0.5 border border-white/10">
              <button
                onClick={() => {
                  const newDur = Math.max(1, (selectedClip.duration || 3) - 0.5);
                  onUpdateClip({ ...selectedClip, duration: newDur });
                }}
                className="p-1 hover:bg-white/10 rounded text-neutral-300 hover:text-white"
                title="Decrease duration"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-2 font-mono font-bold text-purple-300">
                {selectedClip.duration}s
              </span>
              <button
                onClick={() => {
                  const newDur = Math.min(30, (selectedClip.duration || 3) + 0.5);
                  onUpdateClip({ ...selectedClip, duration: newDur });
                }}
                className="p-1 hover:bg-white/10 rounded text-neutral-300 hover:text-white"
                title="Increase duration"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Move left / right & Delete */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onMoveClip(selectedIndex, 'left')}
              disabled={selectedIndex === 0}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed text-white"
              title={t.moveLeft}
            >
              {isRTL ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => onMoveClip(selectedIndex, 'right')}
              disabled={selectedIndex === clips.length - 1}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed text-white"
              title={t.moveRight}
            >
              {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>

            {/* Transition selector */}
            <select
              value={selectedClip.transition || 'none'}
              onChange={(e) => {
                onUpdateClip({ ...selectedClip, transition: e.target.value as any });
              }}
              className="bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-white text-[11px] focus:outline-none focus:border-purple-500"
            >
              <option value="none">بدون انتقال</option>
              <option value="zoom">تكبير (Zoom)</option>
              <option value="fade">تلاشي (Fade)</option>
              <option value="slide">انزلاق (Slide)</option>
            </select>

            <button
              onClick={() => {
                audioEngine.playSoundEffect('delete');
                onDeleteClip(selectedClip.id);
              }}
              className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300"
              title={t.deleteClip}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Text Overlays Indicator Bar */}
      {textOverlays.length > 0 && (
        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 overflow-x-auto pb-1">
          <span className="font-semibold text-neutral-300 flex items-center gap-1">
            <Sliders className="w-3 h-3 text-purple-400" />
            {t.text}:
          </span>
          {textOverlays.map((to) => (
            <span
              key={to.id}
              className="px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-200 truncate max-w-[120px]"
            >
              {to.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
