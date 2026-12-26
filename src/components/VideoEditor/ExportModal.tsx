import React from 'react';
import { X, Download, CheckCircle2, Loader2, Play } from 'lucide-react';
import { SupportedLanguage } from '../../types';
import { translations } from '../../i18n/translations';
import { audioEngine } from '../../services/audioEngine';

interface ExportModalProps {
  language: SupportedLanguage;
  isOpen: boolean;
  onClose: () => void;
  isExporting: boolean;
  progress: number;
  exportedBlob: Blob | null;
  videoTitle: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  language,
  isOpen,
  onClose,
  isExporting,
  progress,
  exportedBlob,
  videoTitle,
}) => {
  const t = translations[language];

  if (!isOpen) return null;

  const downloadVideo = () => {
    if (!exportedBlob) return;
    audioEngine.playSoundEffect('success');
    const url = URL.createObjectURL(exportedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${videoTitle.replace(/\s+/g, '_') || 'video'}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-sm rounded-3xl bg-neutral-900 border border-white/10 p-6 shadow-2xl space-y-6 text-center">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white text-base">
            {isExporting ? t.exportingVideo : t.exportSuccess}
          </h3>
          {!isExporting && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Body */}
        {isExporting ? (
          <div className="py-6 space-y-4">
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <Loader2 className="w-24 h-24 text-purple-600 animate-spin opacity-80" />
              <span className="absolute font-mono font-bold text-lg text-white">
                {progress}%
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              {language === 'ar'
                ? 'جاري تجهيز الإطارات ودمج النصوص والموسيقى بدقة عالية...'
                : 'Rendering frames, compositing text and music in high quality...'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            {/* Video preview element */}
            {exportedBlob && (
              <div className="rounded-2xl overflow-hidden bg-black max-h-56 relative group">
                <video
                  src={URL.createObjectURL(exportedBlob)}
                  controls
                  className="w-full h-full object-contain mx-auto"
                />
              </div>
            )}

            <p className="text-xs text-neutral-300">
              {language === 'ar'
                ? 'الفيديو جاهز للمشاركة على تيك توك، ريلز، وشورتس!'
                : 'Ready to share on TikTok, Instagram Reels, and YouTube Shorts!'}
            </p>

            <button
              onClick={downloadVideo}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 active:scale-98 transition-all"
            >
              <Download className="w-5 h-5" />
              <span>{t.downloadVideo}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
