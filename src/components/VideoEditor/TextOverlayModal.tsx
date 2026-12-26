import React, { useState } from 'react';
import { X, Type, Check, Sparkles } from 'lucide-react';
import { TextOverlay, SupportedLanguage } from '../../types';
import { translations } from '../../i18n/translations';
import { audioEngine } from '../../services/audioEngine';

interface TextOverlayModalProps {
  language: SupportedLanguage;
  isOpen: boolean;
  onClose: () => void;
  onSaveText: (overlay: TextOverlay) => void;
  initialText?: TextOverlay | null;
  videoDuration: number;
}

export const TextOverlayModal: React.FC<TextOverlayModalProps> = ({
  language,
  isOpen,
  onClose,
  onSaveText,
  initialText,
  videoDuration,
}) => {
  const t = translations[language];

  const [text, setText] = useState(initialText?.text || '');
  const [color, setColor] = useState(initialText?.color || '#ffffff');
  const [bgColor, setBgColor] = useState(initialText?.backgroundColor || 'rgba(0, 0, 0, 0.65)');
  const [fontSize, setFontSize] = useState(initialText?.fontSize || 24);
  const [animation, setAnimation] = useState<'pop' | 'fade' | 'none' | 'typewriter'>(initialText?.animation || 'pop');
  const [yPos, setYPos] = useState<number>(initialText?.y || 50); // 20: top, 50: center, 80: bottom

  if (!isOpen) return null;

  const colorPresets = ['#ffffff', '#facc15', '#38bdf8', '#f43f5e', '#a855f7', '#22c55e'];
  const bgPresets = [
    'rgba(0, 0, 0, 0.7)',
    'rgba(79, 70, 229, 0.8)',
    'rgba(236, 72, 153, 0.8)',
    'rgba(245, 158, 11, 0.85)',
    '', // transparent
  ];

  const handleSave = () => {
    if (!text.trim()) return;

    const overlay: TextOverlay = {
      id: initialText?.id || `txt-${Date.now()}`,
      text: text.trim(),
      startTime: initialText?.startTime || 0,
      duration: initialText?.duration || Math.min(4, Math.max(2, videoDuration)),
      x: 50,
      y: yPos,
      fontSize,
      color,
      backgroundColor: bgColor || undefined,
      animation,
    };

    audioEngine.playSoundEffect('success');
    onSaveText(overlay);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-neutral-900 border border-white/10 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white text-base">{t.addText}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
          {/* Live Preview of Text Badge */}
          <div className="h-28 rounded-2xl bg-gradient-to-br from-neutral-950 to-neutral-800 border border-white/10 flex items-center justify-center p-3 relative overflow-hidden">
            <div
              className="px-4 py-2 rounded-xl transition-all max-w-[90%] text-center"
              style={{
                backgroundColor: bgColor || 'transparent',
                color: color,
                fontSize: `${Math.max(14, fontSize * 0.75)}px`,
                fontWeight: 700,
              }}
            >
              {text || (language === 'ar' ? 'معاينة النص هنا...' : 'Text Preview Here...')}
            </div>
          </div>

          {/* Text Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {language === 'ar' ? 'محتوى النص' : 'Text Content'}
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={language === 'ar' ? 'اكتب عبارة الفيديو هنا...' : 'Type video caption here...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-purple-500"
              autoFocus
            />
          </div>

          {/* Position Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {language === 'ar' ? 'موضع النص' : 'Position'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setYPos(25)}
                className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                  yPos === 25
                    ? 'bg-purple-600/30 border-purple-500 text-white'
                    : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                }`}
              >
                {language === 'ar' ? 'أعلى' : 'Top'}
              </button>
              <button
                type="button"
                onClick={() => setYPos(50)}
                className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                  yPos === 50
                    ? 'bg-purple-600/30 border-purple-500 text-white'
                    : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                }`}
              >
                {language === 'ar' ? 'وسط' : 'Center'}
              </button>
              <button
                type="button"
                onClick={() => setYPos(75)}
                className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                  yPos === 75
                    ? 'bg-purple-600/30 border-purple-500 text-white'
                    : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                }`}
              >
                {language === 'ar' ? 'أسفل' : 'Bottom'}
              </button>
            </div>
          </div>

          {/* Color Palettes */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {language === 'ar' ? 'لون الخط' : 'Font Color'}
            </label>
            <div className="flex items-center gap-2">
              {colorPresets.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === c ? 'scale-110 border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Background Highlight */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {language === 'ar' ? 'خلفية النص' : 'Highlight Box'}
            </label>
            <div className="flex items-center gap-2">
              {bgPresets.map((bg, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBgColor(bg)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                    bgColor === bg
                      ? 'border-purple-400 ring-2 ring-purple-500/40 text-white'
                      : 'border-white/10 text-neutral-400'
                  }`}
                  style={{ backgroundColor: bg || 'transparent' }}
                >
                  {bg ? `نمط ${idx + 1}` : (language === 'ar' ? 'بدون' : 'None')}
                </button>
              ))}
            </div>
          </div>

          {/* Animation Effect */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              {language === 'ar' ? 'حركة الظهور' : 'Animation'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['pop', 'fade', 'none'] as const).map((anim) => (
                <button
                  key={anim}
                  type="button"
                  onClick={() => setAnimation(anim)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    animation === anim
                      ? 'bg-purple-600/30 border-purple-500 text-white'
                      : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {anim === 'pop'
                    ? (language === 'ar' ? 'انبثاق (Pop)' : 'Pop')
                    : anim === 'fade'
                    ? (language === 'ar' ? 'تلاشي (Fade)' : 'Fade')
                    : (language === 'ar' ? 'ثابت' : 'Static')}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-neutral-300">
              <span className="font-bold">{language === 'ar' ? 'حجم الخط' : 'Font Size'}</span>
              <span className="font-mono text-purple-300">{fontSize}px</span>
            </div>
            <input
              type="range"
              min="16"
              max="42"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-purple-600"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-neutral-950 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-300 text-xs font-bold"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={!text.trim()}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-purple-600/30"
          >
            <Check className="w-4 h-4" />
            <span>{t.done}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
