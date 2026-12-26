import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Video, 
  Clock, 
  Loader2, 
  Edit3, 
  CheckCircle,
  PlayCircle,
  Wand2
} from 'lucide-react';
import { SupportedLanguage, ScriptScene, VideoProject, VideoClip, TextOverlay } from '../../types';
import { translations } from '../../i18n/translations';
import { aiService } from '../../services/aiService';
import { audioEngine } from '../../services/audioEngine';
import { SAMPLE_IMAGES, PRESET_AUDIO_TRACKS } from '../SampleMedia';

interface TextToVideoViewProps {
  language: SupportedLanguage;
  onOpenProjectInEditor: (project: VideoProject) => void;
  onBackToHome: () => void;
}

export const TextToVideoView: React.FC<TextToVideoViewProps> = ({
  language,
  onOpenProjectInEditor,
  onBackToHome,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';

  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('cinematic');
  const [targetDuration, setTargetDuration] = useState(15);
  const [isGenerating, setIsGenerating] = useState(false);
  const [scenes, setScenes] = useState<ScriptScene[]>([]);
  const [projectTitle, setProjectTitle] = useState('');

  const quickIdeas = [
    t.t2vIdea1,
    t.t2vIdea2,
    t.t2vIdea3,
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    audioEngine.playSoundEffect('click');

    try {
      const generated = await aiService.generateScriptScenes(
        prompt.trim(),
        language,
        style,
        targetDuration
      );

      // Assign matching sample images for each scene
      const scenesWithImages = generated.map((s, idx) => ({
        ...s,
        selectedImageUrl: SAMPLE_IMAGES[idx % SAMPLE_IMAGES.length].url,
      }));

      setScenes(scenesWithImages);
      setProjectTitle(prompt.slice(0, 30) || 'فيديو AI');
      audioEngine.playSoundEffect('success');
    } catch (e) {
      console.error('Error generating scenes:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendToEditor = () => {
    if (scenes.length === 0) return;

    // Convert scenes into video clips and text overlays
    let accumulatedTime = 0;
    const clips: VideoClip[] = [];
    const textOverlays: TextOverlay[] = [];

    scenes.forEach((scene, idx) => {
      const dur = scene.duration || 3;
      clips.push({
        id: `clip-ai-${Date.now()}-${idx}`,
        type: 'image',
        title: scene.title,
        url: scene.selectedImageUrl || SAMPLE_IMAGES[idx % SAMPLE_IMAGES.length].url,
        thumbnailUrl: scene.selectedImageUrl || SAMPLE_IMAGES[idx % SAMPLE_IMAGES.length].url,
        duration: dur,
        volume: 0,
        transition: scene.transition || 'zoom',
        filter: style === 'cinematic' ? 'cinematic' : 'vibrant',
      });

      if (scene.overlayText) {
        textOverlays.push({
          id: `txt-ai-${Date.now()}-${idx}`,
          text: scene.overlayText,
          startTime: accumulatedTime + 0.3,
          duration: Math.max(1.8, dur - 0.5),
          x: 50,
          y: 75,
          fontSize: 24,
          color: '#ffffff',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          animation: 'pop',
        });
      }

      accumulatedTime += dur;
    });

    const newProject: VideoProject = {
      id: `proj-t2v-${Date.now()}`,
      title: projectTitle || prompt.slice(0, 30) || 'مشروع نص إلى فيديو',
      aspectRatio: '9:16',
      clips,
      textOverlays,
      audioTrack: PRESET_AUDIO_TRACKS[style === 'cinematic' ? 2 : 0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalDuration: accumulatedTime,
      thumbnailUrl: clips[0]?.url,
    };

    audioEngine.playSoundEffect('success');
    onOpenProjectInEditor(newProject);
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

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-xs font-bold text-indigo-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.textToVideo}</span>
        </div>
      </div>

      {/* Main Form */}
      <div className="rounded-3xl bg-neutral-900 border border-white/10 p-5 sm:p-7 space-y-5 shadow-2xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-1">
            {t.t2vTitle}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            {language === 'ar'
              ? 'اكتب الفكرة أو النص وسيقوم الذكاء الاصطناعي بتنظيمها إلى مشاهد جاهزة للإنتاج'
              : 'Write your script or idea and AI will generate scenes ready for instant editing'}
          </p>
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t.t2vPlaceholder}
            className="w-full p-4 rounded-2xl bg-neutral-950 border border-white/10 text-white placeholder-neutral-500 text-sm focus:outline-none focus:border-indigo-500 leading-relaxed transition-colors resize-none"
          />

          {/* Quick Suggestions Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-neutral-400">
              {t.t2vSuggestions}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickIdeas.map((idea, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    audioEngine.playSoundEffect('click');
                    setPrompt(idea);
                  }}
                  className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-white transition-all text-start"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Style & Duration Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Visual Style */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300">
              {t.t2vStyle}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'cinematic', label: language === 'ar' ? 'سينمائي' : 'Cinematic' },
                { id: 'pop', label: language === 'ar' ? 'تريند حماسي' : 'Viral Pop' },
                { id: 'minimal', label: language === 'ar' ? 'بسيط وأنيق' : 'Minimal' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyle(st.id)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    style === st.id
                      ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-sm'
                      : 'bg-neutral-950 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target Duration */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-neutral-300 flex items-center justify-between">
              <span>{t.t2vDuration}</span>
              <span className="font-mono text-indigo-400 font-bold">{targetDuration} {t.seconds}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[12, 18, 30].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTargetDuration(sec)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    targetDuration === sec
                      ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-sm'
                      : 'bg-neutral-950 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                >
                  {sec} {t.seconds}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/25 active:scale-[0.99] transition-all cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{t.t2vGenerating}</span>
            </>
          ) : (
            <>
              <Wand2 className="w-5 h-5" />
              <span>{t.t2vGenerateBtn}</span>
            </>
          )}
        </button>
      </div>

      {/* Generated Scenes Section */}
      {scenes.length > 0 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">{t.t2vScenesTitle}</h3>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold">
                {scenes.length} {language === 'ar' ? 'مشاهد' : 'scenes'}
              </span>
            </div>

            <button
              onClick={handleSendToEditor}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold shadow-lg shadow-purple-600/30 active:scale-95 transition-all"
            >
              <Video className="w-4 h-4" />
              <span>{t.t2vSendToEditor}</span>
            </button>
          </div>

          <div className="space-y-3">
            {scenes.map((scene, idx) => (
              <div
                key={scene.id}
                className="p-4 rounded-2xl bg-neutral-900 border border-white/10 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between hover:border-indigo-500/40 transition-colors"
              >
                <div className="flex items-start gap-3 w-full sm:w-auto flex-1">
                  {/* Thumbnail */}
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0 border border-white/10">
                    <img
                      src={scene.selectedImageUrl}
                      alt={scene.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 end-1 px-1 rounded bg-black/80 text-[10px] font-mono text-white">
                      {scene.duration}s
                    </span>
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-400">
                        #{idx + 1}
                      </span>
                      <h4 className="font-bold text-sm text-white">{scene.title}</h4>
                    </div>
                    <p className="text-xs text-neutral-300 line-clamp-1">
                      {scene.visualDescription}
                    </p>
                    {scene.overlayText && (
                      <span className="inline-block px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-semibold text-purple-300">
                        "{scene.overlayText}"
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                  <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg border border-white/10 text-xs">
                    <Clock className="w-3 h-3 text-neutral-400" />
                    <span className="font-mono text-neutral-300">{scene.duration}s</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={handleSendToEditor}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-purple-600/30 active:scale-98 transition-all"
            >
              <Video className="w-5 h-5" />
              <span>{t.t2vSendToEditor}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
