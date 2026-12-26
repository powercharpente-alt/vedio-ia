import React, { useRef, useState } from 'react';
import { X, Music, Volume2, Upload, Play, Square, Check } from 'lucide-react';
import { AudioTrack, SupportedLanguage } from '../../types';
import { translations } from '../../i18n/translations';
import { PRESET_AUDIO_TRACKS } from '../SampleMedia';
import { audioEngine } from '../../services/audioEngine';

interface AudioModalProps {
  language: SupportedLanguage;
  isOpen: boolean;
  onClose: () => void;
  currentAudio: AudioTrack | null;
  clipsVolume: number;
  onSelectAudio: (track: AudioTrack | null) => void;
  onChangeClipsVolume: (volume: number) => void;
}

export const AudioModal: React.FC<AudioModalProps> = ({
  language,
  isOpen,
  onClose,
  currentAudio,
  clipsVolume,
  onSelectAudio,
  onChangeClipsVolume,
}) => {
  const t = translations[language];
  const audioInputRef = useRef<HTMLInputElement>(null);

  const [selectedTrack, setSelectedTrack] = useState<AudioTrack | null>(currentAudio);
  const [musicVol, setMusicVol] = useState<number>(currentAudio?.volume || 80);
  const [clipsVol, setClipsVol] = useState<number>(clipsVolume);
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTogglePreview = (track: AudioTrack) => {
    if (previewingTrackId === track.id) {
      audioEngine.stopMusic();
      setPreviewingTrackId(null);
    } else {
      audioEngine.playMusic(track.genre || 'upbeat', track.url);
      setPreviewingTrackId(track.id);
    }
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const customTrack: AudioTrack = {
      id: `audio-custom-${Date.now()}`,
      title: file.name.slice(0, 30),
      artist: language === 'ar' ? 'ملف صوتي مخصص' : 'Custom Audio',
      type: 'upload',
      url: url,
      duration: 60,
      volume: musicVol,
    };

    setSelectedTrack(customTrack);
    audioEngine.playSoundEffect('success');
  };

  const handleSave = () => {
    audioEngine.stopMusic();
    if (selectedTrack) {
      onSelectAudio({ ...selectedTrack, volume: musicVol });
    } else {
      onSelectAudio(null);
    }
    onChangeClipsVolume(clipsVol);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-neutral-900 border border-white/10 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white text-base">{t.music}</h3>
          </div>
          <button
            onClick={() => {
              audioEngine.stopMusic();
              onClose();
            }}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-5 overflow-y-auto max-h-[70vh]">
          {/* Preset Soundtracks */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-300">
              {t.tracks}
            </label>
            <div className="space-y-2">
              {PRESET_AUDIO_TRACKS.map((track) => {
                const isSelected = selectedTrack?.id === track.id;
                const isPlaying = previewingTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => setSelectedTrack(track)}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600/20 border-purple-500 shadow-md ring-1 ring-purple-500/50'
                        : 'bg-white/5 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePreview(track);
                        }}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                          isPlaying
                            ? 'bg-purple-600 text-white animate-pulse'
                            : 'bg-white/10 text-neutral-300 hover:text-white'
                        }`}
                        title="Preview audio"
                      >
                        {isPlaying ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                      </button>

                      <div>
                        <h4 className="font-bold text-xs text-white">
                          {track.title}
                        </h4>
                        <p className="text-[11px] text-neutral-400">{track.artist}</p>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upload Custom Audio */}
          <div className="pt-1">
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleCustomAudioUpload}
            />
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-white/20 hover:border-purple-400 bg-white/5 hover:bg-purple-600/10 flex items-center justify-center gap-2 text-xs font-bold text-neutral-300 hover:text-white transition-all"
            >
              <Upload className="w-4 h-4 text-purple-400" />
              <span>{language === 'ar' ? 'رفع ملف صوتي من الجهاز' : 'Upload custom sound file'}</span>
            </button>
          </div>

          {/* Audio Volume Controls */}
          <div className="space-y-4 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Volume2 className="w-4 h-4 text-purple-400" />
              <span>{t.soundControl}</span>
            </div>

            {/* Music Volume */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-neutral-300">
                <span>{t.musicVolume}</span>
                <span className="font-mono text-purple-300">{musicVol}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={musicVol}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMusicVol(val);
                  audioEngine.setMusicVolume(val);
                }}
                className="w-full accent-purple-600"
              />
            </div>

            {/* Original Clips Volume */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-neutral-300">
                <span>{t.clipsVolume}</span>
                <span className="font-mono text-purple-300">{clipsVol}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={clipsVol}
                onChange={(e) => setClipsVol(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-neutral-950 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setSelectedTrack(null);
              audioEngine.stopMusic();
            }}
            className="text-xs text-rose-400 hover:underline font-semibold"
          >
            {language === 'ar' ? 'إزالة الموسيقى' : 'Remove Music'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                audioEngine.stopMusic();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-300 text-xs font-bold"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md shadow-purple-600/30"
            >
              <Check className="w-4 h-4" />
              <span>{t.done}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
