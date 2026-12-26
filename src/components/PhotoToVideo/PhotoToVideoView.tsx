import React, { useRef, useState } from 'react';
import { 
  Images, 
  ArrowLeft, 
  ArrowRight, 
  Upload, 
  Trash2, 
  Sparkles, 
  Music, 
  Clock, 
  Play, 
  Check, 
  Plus
} from 'lucide-react';
import { SupportedLanguage, VideoProject, VideoClip, AspectRatio, TransitionType } from '../../types';
import { translations } from '../../i18n/translations';
import { SAMPLE_IMAGES, PRESET_AUDIO_TRACKS } from '../SampleMedia';
import { audioEngine } from '../../services/audioEngine';

interface PhotoToVideoViewProps {
  language: SupportedLanguage;
  onOpenProjectInEditor: (project: VideoProject) => void;
  onBackToHome: () => void;
}

export const PhotoToVideoView: React.FC<PhotoToVideoViewProps> = ({
  language,
  onOpenProjectInEditor,
  onBackToHome,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedPhotoUrls, setSelectedPhotoUrls] = useState<string[]>([
    SAMPLE_IMAGES[0].url,
    SAMPLE_IMAGES[2].url,
    SAMPLE_IMAGES[4].url,
  ]);
  const [transition, setTransition] = useState<TransitionType>('zoom');
  const [durationPerPhoto, setDurationPerPhoto] = useState<number>(3);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [selectedTrackIndex, setSelectedTrackIndex] = useState<number>(0);
  const [projectTitle, setProjectTitle] = useState(
    language === 'ar' ? 'فيديو ألبوم الصور' : 'Photo Reel Story'
  );

  const handleDeviceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    setSelectedPhotoUrls((prev) => [...prev, ...urls]);
    audioEngine.playSoundEffect('success');
  };

  const handleToggleSamplePhoto = (url: string) => {
    setSelectedPhotoUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
    audioEngine.playSoundEffect('click');
  };

  const handleRemovePhoto = (index: number) => {
    setSelectedPhotoUrls((prev) => prev.filter((_, idx) => idx !== index));
    audioEngine.playSoundEffect('delete');
  };

  const handleGenerateProject = () => {
    if (selectedPhotoUrls.length === 0) return;

    const clips: VideoClip[] = selectedPhotoUrls.map((url, idx) => ({
      id: `clip-p2v-${Date.now()}-${idx}`,
      type: 'image',
      title: `Photo #${idx + 1}`,
      url: url,
      thumbnailUrl: url,
      duration: durationPerPhoto,
      volume: 0,
      transition: transition,
      filter: 'vibrant',
    }));

    const totalDuration = clips.length * durationPerPhoto;

    const project: VideoProject = {
      id: `proj-p2v-${Date.now()}`,
      title: projectTitle || 'فيديو ألبوم الصور',
      aspectRatio: aspectRatio,
      clips,
      textOverlays: [
        {
          id: `txt-p2v-${Date.now()}`,
          text: language === 'ar' ? 'ذكريات لا تُنسى ✨' : 'Unforgettable Moments ✨',
          startTime: 0.5,
          duration: Math.min(3, totalDuration),
          x: 50,
          y: 75,
          fontSize: 26,
          color: '#ffffff',
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          animation: 'pop',
        },
      ],
      audioTrack: PRESET_AUDIO_TRACKS[selectedTrackIndex] || PRESET_AUDIO_TRACKS[0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalDuration,
      thumbnailUrl: selectedPhotoUrls[0],
    };

    audioEngine.playSoundEffect('success');
    onOpenProjectInEditor(project);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6 space-y-6 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            audioEngine.playSoundEffect('click');
            onBackToHome();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-neutral-300 hover:text-white"
        >
          {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{t.back}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-500/30 text-xs font-bold text-pink-300">
          <Images className="w-3.5 h-3.5" />
          <span>{t.photosToVideo}</span>
        </div>
      </div>

      <div className="rounded-3xl bg-neutral-900 border border-white/10 p-5 sm:p-7 space-y-6 shadow-2xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
            {t.p2vTitle}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            {language === 'ar'
              ? 'اختر مجموعة صورك المفضلة وسنحولها فوراً إلى فيديو جذاب مع انتقالات ناعمة وموسيقى'
              : 'Select your photos to instantly create a stylish video reel with transitions & music'}
          </p>
        </div>

        {/* Selected Photos Strip */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-300">
              {t.p2vSelectPhotos} ({selectedPhotoUrls.length})
            </span>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.p2vUploadOwn}</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleDeviceUpload}
          />

          {/* Photos Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {selectedPhotoUrls.map((url, idx) => (
              <div
                key={idx}
                className="relative h-24 rounded-2xl overflow-hidden border-2 border-pink-500/60 group shadow-md"
              >
                <img src={url} alt={`Selected ${idx}`} className="w-full h-full object-cover" />
                <span className="absolute top-1 start-1 px-1 rounded bg-black/70 text-[9px] font-bold text-white">
                  #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  className="absolute top-1 end-1 p-1 rounded-full bg-rose-600/90 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}

            {/* Add Photo Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-24 rounded-2xl border-2 border-dashed border-white/20 hover:border-pink-400 bg-white/5 hover:bg-pink-600/10 flex flex-col items-center justify-center gap-1 text-neutral-400 hover:text-white transition-all"
            >
              <Plus className="w-5 h-5 text-pink-400" />
              <span className="text-[10px] font-bold">{t.addMedia}</span>
            </button>
          </div>
        </div>

        {/* Quick Sample Photos Library */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <span className="text-xs font-bold text-neutral-400">
            {t.p2vSelectFromLibrary}:
          </span>
          <div className="grid grid-cols-6 gap-2">
            {SAMPLE_IMAGES.map((img) => {
              const isSelected = selectedPhotoUrls.includes(img.url);
              return (
                <div
                  key={img.id}
                  onClick={() => handleToggleSamplePhoto(img.url)}
                  className={`relative h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    isSelected
                      ? 'border-pink-500 shadow-md ring-2 ring-pink-500/40'
                      : 'border-white/10 hover:border-white/30 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                  {isSelected && (
                    <div className="absolute inset-0 bg-pink-600/30 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Customization Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          {/* Transition Style */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>{t.p2vTransitionStyle}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'zoom', label: language === 'ar' ? 'تكبير سينمائي' : 'Zoom In' },
                { id: 'fade', label: language === 'ar' ? 'تلاشي ناعم' : 'Smooth Fade' },
                { id: 'slide', label: language === 'ar' ? 'انزلاق جانبي' : 'Slide' },
              ].map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTransition(tr.id as TransitionType)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    transition === tr.id
                      ? 'bg-pink-600/30 border-pink-500 text-white shadow-sm'
                      : 'bg-neutral-950 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Duration Per Photo */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                {t.p2vDurationPerPhoto}
              </span>
              <span className="font-mono text-pink-300 font-bold">{durationPerPhoto} {t.seconds}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[2, 3, 4].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDurationPerPhoto(sec)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    durationPerPhoto === sec
                      ? 'bg-pink-600/30 border-pink-500 text-white shadow-sm'
                      : 'bg-neutral-950 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {sec} {t.seconds}
                </button>
              ))}
            </div>
          </div>

          {/* Background Music */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300 flex items-center gap-1">
              <Music className="w-3.5 h-3.5 text-purple-400" />
              <span>{t.p2vChooseMusic}</span>
            </label>
            <select
              value={selectedTrackIndex}
              onChange={(e) => setSelectedTrackIndex(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs font-semibold focus:outline-none focus:border-pink-500"
            >
              {PRESET_AUDIO_TRACKS.map((track, idx) => (
                <option key={track.id} value={idx}>
                  {track.title}
                </option>
              ))}
            </select>
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {t.videoRatio}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['9:16', '1:1', '16:9'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    aspectRatio === r
                      ? 'bg-pink-600/30 border-pink-500 text-white shadow-sm'
                      : 'bg-neutral-950 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerateProject}
          disabled={selectedPhotoUrls.length === 0}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-pink-600/30 active:scale-98 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>{t.p2vCreateBtn}</span>
        </button>
      </div>
    </div>
  );
};
