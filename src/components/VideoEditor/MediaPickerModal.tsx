import React, { useRef, useState } from 'react';
import { X, Upload, Film, Image as ImageIcon, Check } from 'lucide-react';
import { VideoClip, SupportedLanguage } from '../../types';
import { translations } from '../../i18n/translations';
import { SAMPLE_IMAGES, SAMPLE_VIDEOS } from '../SampleMedia';
import { audioEngine } from '../../services/audioEngine';

interface MediaPickerModalProps {
  language: SupportedLanguage;
  isOpen: boolean;
  onClose: () => void;
  onAddClips: (clips: VideoClip[]) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  language,
  isOpen,
  onClose,
  onAddClips,
}) => {
  const t = translations[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'presets' | 'upload'>('presets');
  const [selectedPresetUrls, setSelectedPresetUrls] = useState<string[]>([]);

  if (!isOpen) return null;

  // Handle local files from user's phone / computer
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newClips: VideoClip[] = [];
    Array.from(files).forEach((file) => {
      const isVideo = file.type.startsWith('video');
      const url = URL.createObjectURL(file);
      newClips.push({
        id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        type: isVideo ? 'video' : 'image',
        title: file.name.slice(0, 24),
        url: url,
        thumbnailUrl: url,
        duration: isVideo ? 5 : 3.5,
        volume: isVideo ? 100 : 0,
        transition: 'zoom',
        filter: 'none',
      });
    });

    audioEngine.playSoundEffect('success');
    onAddClips(newClips);
    onClose();
  };

  const togglePresetSelect = (url: string) => {
    setSelectedPresetUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  const handleConfirmPresets = () => {
    const clipsToAdd: VideoClip[] = [];

    // Check sample videos
    SAMPLE_VIDEOS.forEach((v) => {
      if (selectedPresetUrls.includes(v.url)) {
        clipsToAdd.push({
          ...v,
          id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        });
      }
    });

    // Check sample images
    SAMPLE_IMAGES.forEach((img) => {
      if (selectedPresetUrls.includes(img.url)) {
        clipsToAdd.push({
          id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          type: 'image',
          title: language === 'ar' ? img.title : img.titleEn,
          url: img.url,
          thumbnailUrl: img.url,
          duration: 3.5,
          volume: 0,
          transition: 'zoom',
          filter: 'vibrant',
        });
      }
    });

    if (clipsToAdd.length > 0) {
      audioEngine.playSoundEffect('success');
      onAddClips(clipsToAdd);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-neutral-900 border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white text-base">{t.addMedia}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex p-2 bg-neutral-950/60 border-b border-white/5 gap-2">
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'presets'
                ? 'bg-purple-600 text-white shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {t.browsePresetClips}
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'upload'
                ? 'bg-purple-600 text-white shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {t.uploadFromDevice}
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh] space-y-4">
          {activeTab === 'upload' ? (
            <div className="space-y-4 text-center py-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={handleFileUpload}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-8 rounded-2xl border-2 border-dashed border-purple-500/40 hover:border-purple-500 bg-purple-500/5 hover:bg-purple-500/10 transition-all cursor-pointer space-y-3"
              >
                <div className="w-14 h-14 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center mx-auto">
                  <Upload className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-white text-base">
                  {t.addPhotosAndVideos}
                </h4>
                <p className="text-xs text-neutral-400">
                  {language === 'ar'
                    ? 'اختر من معرض الصور أو سجل مقطعاً فوراً'
                    : 'Choose from photos, videos or record new'}
                </p>
                <button
                  type="button"
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs shadow-md shadow-purple-600/30"
                >
                  {t.uploadFromDevice}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-neutral-400">
                {language === 'ar'
                  ? 'اختر مقطعاً أو أكثر لإضافتها مباشرة للفيديو:'
                  : 'Select one or more clips to add to your timeline:'}
              </p>

              {/* Sample Videos */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-neutral-400 flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-purple-400" />
                  {language === 'ar' ? 'فيديوهات سينمائية' : 'Cinematic Videos'}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {SAMPLE_VIDEOS.map((v) => {
                    const isSelected = selectedPresetUrls.includes(v.url);
                    return (
                      <div
                        key={v.id}
                        onClick={() => togglePresetSelect(v.url)}
                        className={`relative h-24 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          isSelected
                            ? 'border-purple-500 shadow-md ring-2 ring-purple-500/40'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                      >
                        <img
                          src={v.thumbnailUrl || v.url}
                          alt={v.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                        <span className="absolute bottom-1.5 start-2 text-[11px] font-semibold text-white truncate max-w-[80%]">
                          {v.title}
                        </span>
                        {isSelected && (
                          <div className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sample Images */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-neutral-400 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  {language === 'ar' ? 'صور عالية الدقة' : 'High Quality Photos'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {SAMPLE_IMAGES.map((img) => {
                    const isSelected = selectedPresetUrls.includes(img.url);
                    return (
                      <div
                        key={img.id}
                        onClick={() => togglePresetSelect(img.url)}
                        className={`relative h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          isSelected
                            ? 'border-purple-500 shadow-md ring-2 ring-purple-500/40'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'presets' && (
          <div className="p-3 border-t border-white/10 bg-neutral-950 flex items-center justify-between">
            <span className="text-xs text-neutral-400">
              {selectedPresetUrls.length} {language === 'ar' ? 'عناصر محددة' : 'selected'}
            </span>
            <button
              onClick={handleConfirmPresets}
              disabled={selectedPresetUrls.length === 0}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-all shadow-md shadow-purple-600/30"
            >
              {language === 'ar' ? 'إضافة إلى الفيديو' : 'Add to Video'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
