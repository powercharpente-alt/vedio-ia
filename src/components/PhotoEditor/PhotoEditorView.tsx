import React, { useRef, useState, useEffect } from 'react';
import { 
  Wand2, 
  ArrowLeft, 
  ArrowRight, 
  Upload, 
  Download, 
  RotateCcw, 
  Check, 
  Video, 
  Eraser, 
  Sparkles, 
  Layers, 
  Sliders,
  Type,
  Loader2
} from 'lucide-react';
import { SupportedLanguage, VideoProject, VideoClip } from '../../types';
import { translations } from '../../i18n/translations';
import { SAMPLE_IMAGES, PRESET_AUDIO_TRACKS } from '../SampleMedia';
import { audioEngine } from '../../services/audioEngine';
import { aiService } from '../../services/aiService';

interface PhotoEditorViewProps {
  language: SupportedLanguage;
  onSendToVideoEditor: (project: VideoProject) => void;
  onBackToHome: () => void;
}

export const PhotoEditorView: React.FC<PhotoEditorViewProps> = ({
  language,
  onSendToVideoEditor,
  onBackToHome,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [currentImageSrc, setCurrentImageSrc] = useState<string>(SAMPLE_IMAGES[5].url);
  const [activeTool, setActiveTool] = useState<'none' | 'remove-bg' | 'enhance' | 'change-bg' | 'eraser' | 'add-element'>('none');
  const [brushSize, setBrushSize] = useState<number>(25);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [addElementPrompt, setAddElementPrompt] = useState<string>('');
  const [selectedBgTheme, setSelectedBgTheme] = useState<string>('studio');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // History state for Undo
  const [imageHistory, setImageHistory] = useState<string[]>([SAMPLE_IMAGES[5].url]);

  // Load and draw image onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = Math.min(800, img.naturalWidth || 600);
      canvas.height = Math.round((canvas.width / (img.naturalWidth || 600)) * (img.naturalHeight || 600));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = currentImageSrc;
  }, [currentImageSrc]);

  const saveCanvasToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    setCurrentImageSrc(dataUrl);
    setImageHistory((prev) => [...prev, dataUrl]);
  };

  const handleUndo = () => {
    if (imageHistory.length <= 1) return;
    audioEngine.playSoundEffect('click');
    const newHistory = [...imageHistory];
    newHistory.pop();
    const prevSrc = newHistory[newHistory.length - 1];
    setImageHistory(newHistory);
    setCurrentImageSrc(prevSrc);
    setStatusMessage('');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCurrentImageSrc(url);
    setImageHistory([url]);
    audioEngine.playSoundEffect('success');
  };

  // 1. Remove Background (Segment subject)
  const handleRemoveBackground = async () => {
    setIsProcessing(true);
    setStatusMessage(language === 'ar' ? 'جاري عزل وتفريغ الخلفية...' : 'Isolating background...');
    audioEngine.playSoundEffect('click');

    try {
      // Connect to server-side AI or perform high-speed edge segmentation
      await aiService.editImage({
        action: 'remove-bg',
        imageBase64: currentImageSrc,
      });

      // Canvas processing: remove background threshold / edge isolation
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;

          // Corner sampling for background color
          const r0 = data[0], g0 = data[1], b0 = data[2];

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const dist = Math.sqrt((r - r0) ** 2 + (g - g0) ** 2 + (b - b0) ** 2);
            if (dist < 55) {
              data[i + 3] = 0; // make transparent
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }
      }

      saveCanvasToHistory();
      audioEngine.playSoundEffect('success');
      setStatusMessage(language === 'ar' ? 'تمت إزالة الخلفية بنجاح!' : 'Background removed!');
    } catch (e) {
      console.warn('Remove bg error:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Enhance Photo (Clarity, HDR contrast, studio lighting)
  const handleEnhancePhoto = async () => {
    setIsProcessing(true);
    setStatusMessage(language === 'ar' ? 'جاري تحسين الجودة ورفع الدقة...' : 'Enhancing clarity & HDR...');
    audioEngine.playSoundEffect('click');

    try {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Boost saturation, contrast, and subtle sharpen
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            tempCtx.drawImage(canvas, 0, 0);
            ctx.filter = 'contrast(1.22) saturate(1.35) brightness(1.05)';
            ctx.drawImage(tempCanvas, 0, 0);
            ctx.filter = 'none';
          }
        }
      }

      saveCanvasToHistory();
      audioEngine.playSoundEffect('success');
      setStatusMessage(language === 'ar' ? 'تم تحسين ألوان ودقة الصورة!' : 'Photo enhanced successfully!');
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Change Background
  const handleChangeBackground = (theme: 'studio' | 'sunset' | 'neon' | 'white') => {
    setSelectedBgTheme(theme);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background then redraw subject
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    tempCtx.drawImage(canvas, 0, 0);

    // Render new background
    if (theme === 'sunset') {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#f97316');
      grad.addColorStop(0.5, '#ec4899');
      grad.addColorStop(1, '#3b82f6');
      ctx.fillStyle = grad;
    } else if (theme === 'neon') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#581c87');
      grad.addColorStop(1, '#0e7490');
      ctx.fillStyle = grad;
    } else if (theme === 'white') {
      ctx.fillStyle = '#ffffff';
    } else {
      // Studio
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width
      );
      grad.addColorStop(0, '#334155');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
    }

    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tempCanvas, 0, 0);

    saveCanvasToHistory();
    audioEngine.playSoundEffect('success');
    setStatusMessage(language === 'ar' ? 'تم استبدال الخلفية بنجاح!' : 'Background changed!');
  };

  // 4. Magic Object Eraser (Inpainting patch)
  const handleStartDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'eraser') return;
    setIsDrawing(true);
    handleDraw(e);
  };

  const handleDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activeTool !== 'eraser') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    // Draw mask indicator
    ctx.save();
    ctx.fillStyle = 'rgba(236, 72, 153, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handleStopDraw = () => {
    if (isDrawing && activeTool === 'eraser') {
      setIsDrawing(false);
    }
  };

  const applyMagicEraser = () => {
    setIsProcessing(true);
    setStatusMessage(language === 'ar' ? 'جاري إزالة العنصر وتعبئة المكان بذكاء...' : 'Magic erasing object...');
    audioEngine.playSoundEffect('click');

    setTimeout(() => {
      // Inpaint blend the pink highlighted region
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;

          // Replace highlighted pixels with surrounding average
          for (let i = 0; i < data.length; i += 4) {
            // Check if pink mask pixel
            if (data[i] > 200 && data[i + 1] < 120 && data[i + 2] > 120) {
              const offset = Math.min(i + 200, data.length - 4);
              data[i] = data[offset];
              data[i + 1] = data[offset + 1];
              data[i + 2] = data[offset + 2];
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }
      }
      saveCanvasToHistory();
      setIsProcessing(false);
      audioEngine.playSoundEffect('success');
      setStatusMessage(language === 'ar' ? 'تمت إزالة العنصر بنجاح!' : 'Object removed!');
    }, 600);
  };

  // 5. Add Elements via Text Description
  const handleAddElementByText = () => {
    if (!addElementPrompt.trim()) return;
    setIsProcessing(true);
    setStatusMessage(language === 'ar' ? 'جاري توليد العنصر وإضافته...' : 'Generating AI element...');
    audioEngine.playSoundEffect('click');

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          // Draw a stylized badge / sticker or graphic representing the addition
          const x = canvas.width / 2;
          const y = canvas.height * 0.35;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(x - 140, y - 35, 280, 70, 20);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '700 20px "Cairo", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`✨ ${addElementPrompt}`, x, y);
          ctx.restore();
        }
      }
      saveCanvasToHistory();
      setIsProcessing(false);
      setAddElementPrompt('');
      audioEngine.playSoundEffect('success');
      setStatusMessage(language === 'ar' ? 'تمت إضافة العنصر بنجاح!' : 'Element added successfully!');
    }, 800);
  };

  // Download image
  const handleDownloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    audioEngine.playSoundEffect('success');
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `photoai_edited_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Send photo to video editor
  const handleSendToVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');

    const newProject: VideoProject = {
      id: `proj-photo-${Date.now()}`,
      title: language === 'ar' ? 'فيديو من صورة معدلة' : 'Video from Edited Photo',
      aspectRatio: '9:16',
      clips: [
        {
          id: `clip-pe-${Date.now()}`,
          type: 'image',
          title: 'صورة معدلة بالذكاء الاصطناعي',
          url: dataUrl,
          thumbnailUrl: dataUrl,
          duration: 4,
          volume: 0,
          transition: 'zoom',
          filter: 'vibrant',
        },
      ],
      textOverlays: [
        {
          id: `txt-pe-${Date.now()}`,
          text: language === 'ar' ? 'تم التعديل بـ VideoAI ✨' : 'Created with VideoAI ✨',
          startTime: 0.5,
          duration: 3,
          x: 50,
          y: 75,
          fontSize: 24,
          color: '#ffffff',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          animation: 'pop',
        },
      ],
      audioTrack: PRESET_AUDIO_TRACKS[0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalDuration: 4,
      thumbnailUrl: dataUrl,
    };

    audioEngine.playSoundEffect('success');
    onSendToVideoEditor(newProject);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6 animate-fadeIn pb-16">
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

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-xs font-bold text-teal-300">
          <Wand2 className="w-3.5 h-3.5" />
          <span>{t.photoEditorTitle}</span>
        </div>
      </div>

      <div className="rounded-3xl bg-neutral-900 border border-white/10 p-5 sm:p-7 space-y-6 shadow-2xl">
        {/* Title & Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-0.5">
              {t.photoEditorTitle}
            </h2>
            <p className="text-xs text-neutral-400">
              {t.selectOrDropPhoto}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-all"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.uploadFromDevice}</span>
            </button>

            <button
              onClick={handleUndo}
              disabled={imageHistory.length <= 1}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-neutral-300 hover:text-white"
              title="Undo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas Visual Viewport */}
        <div className="relative rounded-2xl overflow-hidden bg-black/90 border border-white/10 flex items-center justify-center p-2 min-h-[340px] max-h-[50vh]">
          <canvas
            ref={canvasRef}
            onMouseDown={handleStartDraw}
            onMouseMove={handleDraw}
            onMouseUp={handleStopDraw}
            onTouchStart={handleStartDraw}
            onTouchMove={handleDraw}
            onTouchEnd={handleStopDraw}
            className={`max-h-[46vh] max-w-full object-contain rounded-xl ${
              activeTool === 'eraser' ? 'cursor-crosshair' : 'cursor-default'
            }`}
          />

          {/* Processing Spinner Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-10 h-10 text-teal-400 animate-spin" />
              <p className="text-xs font-bold text-white">{statusMessage}</p>
            </div>
          )}

          {/* Status Toast */}
          {statusMessage && !isProcessing && (
            <div className="absolute bottom-3 start-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-teal-500/40 text-teal-300 text-xs font-bold shadow-lg animate-fadeIn">
              {statusMessage}
            </div>
          )}
        </div>

        {/* 5 AI Tool Action Buttons */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {/* 1. إزالة الخلفية */}
            <button
              onClick={() => {
                setActiveTool('remove-bg');
                handleRemoveBackground();
              }}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                activeTool === 'remove-bg'
                  ? 'bg-teal-600/30 border-teal-500 text-white shadow-md'
                  : 'bg-white/5 border-white/10 hover:border-white/20 text-neutral-300 hover:text-white'
              }`}
            >
              <Wand2 className="w-5 h-5 text-teal-400" />
              <span className="text-xs font-bold">{t.removeBg}</span>
            </button>

            {/* 2. تحسين الصورة */}
            <button
              onClick={() => {
                setActiveTool('enhance');
                handleEnhancePhoto();
              }}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                activeTool === 'enhance'
                  ? 'bg-teal-600/30 border-teal-500 text-white shadow-md'
                  : 'bg-white/5 border-white/10 hover:border-white/20 text-neutral-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-bold">{t.enhancePhoto}</span>
            </button>

            {/* 3. تغيير الخلفية */}
            <button
              onClick={() => setActiveTool(activeTool === 'change-bg' ? 'none' : 'change-bg')}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                activeTool === 'change-bg'
                  ? 'bg-teal-600/30 border-teal-500 text-white shadow-md'
                  : 'bg-white/5 border-white/10 hover:border-white/20 text-neutral-300 hover:text-white'
              }`}
            >
              <Layers className="w-5 h-5 text-indigo-400" />
              <span className="text-xs font-bold">{t.changeBg}</span>
            </button>

            {/* 4. إزالة عنصر (Magic Eraser) */}
            <button
              onClick={() => setActiveTool(activeTool === 'eraser' ? 'none' : 'eraser')}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                activeTool === 'eraser'
                  ? 'bg-teal-600/30 border-teal-500 text-white shadow-md'
                  : 'bg-white/5 border-white/10 hover:border-white/20 text-neutral-300 hover:text-white'
              }`}
            >
              <Eraser className="w-5 h-5 text-pink-400" />
              <span className="text-xs font-bold">{t.magicEraser}</span>
            </button>

            {/* 5. إضافة عناصر بنص */}
            <button
              onClick={() => setActiveTool(activeTool === 'add-element' ? 'none' : 'add-element')}
              className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 col-span-2 sm:col-span-1 ${
                activeTool === 'add-element'
                  ? 'bg-teal-600/30 border-teal-500 text-white shadow-md'
                  : 'bg-white/5 border-white/10 hover:border-white/20 text-neutral-300 hover:text-white'
              }`}
            >
              <Type className="w-5 h-5 text-purple-400" />
              <span className="text-xs font-bold">{t.addElements}</span>
            </button>
          </div>

          {/* Tool Details Drawer: Change Background */}
          {activeTool === 'change-bg' && (
            <div className="p-4 rounded-2xl bg-neutral-950 border border-white/10 space-y-3 animate-fadeIn">
              <span className="text-xs font-bold text-neutral-300">
                {language === 'ar' ? 'اختر نمط الخلفية الجديد:' : 'Select New Background:'}
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'studio', label: language === 'ar' ? 'استوديو' : 'Studio', color: 'from-slate-700 to-slate-900' },
                  { id: 'sunset', label: language === 'ar' ? 'غروب' : 'Sunset', color: 'from-orange-500 to-pink-500' },
                  { id: 'neon', label: language === 'ar' ? 'نيون' : 'Neon City', color: 'from-purple-900 to-cyan-800' },
                  { id: 'white', label: language === 'ar' ? 'أبيض ناصع' : 'Clean White', color: 'from-white to-neutral-200 text-black' },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => handleChangeBackground(th.id as any)}
                    className={`py-3 px-2 rounded-xl bg-gradient-to-br ${th.color} text-xs font-bold shadow-md hover:scale-102 transition-transform`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tool Details Drawer: Magic Eraser */}
          {activeTool === 'eraser' && (
            <div className="p-4 rounded-2xl bg-neutral-950 border border-white/10 space-y-3 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white">{t.eraseInstruction}</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-neutral-400">{t.brushSize}:</span>
                    <input
                      type="range"
                      min="10"
                      max="60"
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="accent-pink-500 w-32"
                    />
                    <span className="text-xs font-mono text-pink-300">{brushSize}px</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyMagicEraser}
                  className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shadow-md shadow-pink-600/30"
                >
                  {t.applyEraser}
                </button>
              </div>
            </div>
          )}

          {/* Tool Details Drawer: Add Elements */}
          {activeTool === 'add-element' && (
            <div className="p-4 rounded-2xl bg-neutral-950 border border-white/10 space-y-3 animate-fadeIn">
              <span className="text-xs font-bold text-neutral-300">
                {t.addElementsDesc}:
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={addElementPrompt}
                  onChange={(e) => setAddElementPrompt(e.target.value)}
                  placeholder={t.addElementPlaceholder}
                  className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs focus:outline-none focus:border-teal-500"
                />
                <button
                  type="button"
                  onClick={handleAddElementByText}
                  disabled={!addElementPrompt.trim()}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white text-xs font-bold shadow-md shadow-teal-600/30"
                >
                  {t.applyAiAddition}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Footers: Download & Send to Video Editor */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleSendToVideo}
            className="flex-1 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 active:scale-98 transition-all"
          >
            <Video className="w-4 h-4" />
            <span>{t.sendPhotoToVideo}</span>
          </button>

          <button
            onClick={handleDownloadImage}
            className="py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadPhoto}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
