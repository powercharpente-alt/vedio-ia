import React from 'react';
import { 
  Video, 
  Sparkles, 
  Images, 
  Wand2, 
  Plus, 
  Clock, 
  Copy, 
  Trash2, 
  Play, 
  ChevronRight, 
  Flame
} from 'lucide-react';
import { SupportedLanguage, VideoProject, ActiveTab } from '../types';
import { translations } from '../i18n/translations';
import { audioEngine } from '../services/audioEngine';

interface HomeViewProps {
  language: SupportedLanguage;
  projects: VideoProject[];
  onOpenProject: (project: VideoProject) => void;
  onNewProject: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onDeleteProject: (id: string) => void;
  onDuplicateProject: (id: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  projects,
  onOpenProject,
  onNewProject,
  onSelectTab,
  onDeleteProject,
  onDuplicateProject,
}) => {
  const t = translations[language];

  const quickTemplates = [
    {
      title: language === 'ar' ? 'فيديو تيك توك رائج' : language === 'fr' ? 'TikTok Tendance' : 'TikTok Trend Reel',
      desc: language === 'ar' ? 'ريلز رأسي 9:16 مع إيقاع سريع' : '9:16 Vertical with fast beat',
      ratio: '9:16',
      color: 'from-pink-500/20 to-purple-600/20 border-pink-500/30',
      action: () => onNewProject(),
    },
    {
      title: language === 'ar' ? 'إعلان منتج سينمائي' : language === 'fr' ? 'Promo Produit' : 'Cinematic Product Ad',
      desc: language === 'ar' ? 'أبعاد 1:1 مناسبة لإنستغرام' : '1:1 Square layout',
      ratio: '1:1',
      color: 'from-amber-500/20 to-orange-600/20 border-amber-500/30',
      action: () => onNewProject(),
    },
    {
      title: language === 'ar' ? 'قصة يوتيوب عريضة' : language === 'fr' ? 'Histoire YouTube' : 'YouTube Landscape',
      desc: language === 'ar' ? 'أبعاد 16:9 مع لقطات ملحمية' : '16:9 Wide ratio',
      ratio: '16:9',
      color: 'from-blue-500/20 to-indigo-600/20 border-blue-500/30',
      action: () => onNewProject(),
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-8 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-purple-950/40 to-neutral-900 border border-purple-500/20 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-pink-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-xs font-semibold text-purple-300">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>{t.tagline}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-snug">
            {language === 'ar' ? (
              <>
                أنشئ فيديوهات وعدّل صورك <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
                  بالذكاء الاصطناعي في ثوانٍ
                </span>
              </>
            ) : (
              <>
                Create Videos & Edit Photos <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
                  with AI in seconds
                </span>
              </>
            )}
          </h1>

          <p className="text-sm md:text-base text-neutral-300 font-medium">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* 4 Big Main Action Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <span>{language === 'ar' ? 'البدء السريع' : 'Quick Start'}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. إنشاء فيديو */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onNewProject();
            }}
            className="group relative text-start p-5 rounded-2xl bg-gradient-to-br from-purple-900/40 to-neutral-900 border border-purple-500/30 hover:border-purple-400/60 active:scale-[0.98] transition-all shadow-lg hover:shadow-purple-500/10 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-purple-600/30 group-hover:scale-105 transition-transform">
                <Video className="w-7 h-7" />
              </div>
              <span className="p-2 rounded-xl bg-white/10 text-white group-hover:bg-purple-600 transition-colors">
                <Plus className="w-4 h-4" />
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-purple-300 transition-colors">
              {t.createVideo}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.createVideoDesc}
            </p>
          </button>

          {/* 2. نص إلى فيديو */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onSelectTab('text-to-video');
            }}
            className="group relative text-start p-5 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-neutral-900 border border-indigo-500/30 hover:border-indigo-400/60 active:scale-[0.98] transition-all shadow-lg hover:shadow-indigo-500/10 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>
              <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                AI Magic
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-indigo-300 transition-colors">
              {t.textToVideo}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.textToVideoDesc}
            </p>
          </button>

          {/* 3. صور إلى فيديو */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onSelectTab('photos-to-video');
            }}
            className="group relative text-start p-5 rounded-2xl bg-gradient-to-br from-pink-900/40 to-neutral-900 border border-pink-500/30 hover:border-pink-400/60 active:scale-[0.98] transition-all shadow-lg hover:shadow-pink-500/10 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-pink-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-pink-600/30 group-hover:scale-105 transition-transform">
                <Images className="w-7 h-7" />
              </div>
              <span className="p-2 rounded-xl bg-white/10 text-white group-hover:bg-pink-600 transition-colors">
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-pink-300 transition-colors">
              {t.photosToVideo}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.photosToVideoDesc}
            </p>
          </button>

          {/* 4. تعديل صورة */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onSelectTab('photo-editor');
            }}
            className="group relative text-start p-5 rounded-2xl bg-gradient-to-br from-teal-900/40 to-neutral-900 border border-teal-500/30 hover:border-teal-400/60 active:scale-[0.98] transition-all shadow-lg hover:shadow-teal-500/10 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-600/30 group-hover:scale-105 transition-transform">
                <Wand2 className="w-7 h-7" />
              </div>
              <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Photo AI
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-1.5 group-hover:text-teal-300 transition-colors">
              {t.editPhoto}
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.editPhotoDesc}
            </p>
          </button>
        </div>
      </div>

      {/* Inspiring Templates */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <span>{t.recentTemplates}</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickTemplates.map((template, idx) => (
            <div
              key={idx}
              onClick={() => {
                audioEngine.playSoundEffect('click');
                template.action();
              }}
              className={`p-4 rounded-2xl bg-gradient-to-b ${template.color} bg-neutral-900/60 border hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex flex-col justify-between`}
            >
              <div>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-neutral-200 mb-2">
                  {template.ratio}
                </span>
                <h4 className="font-bold text-sm text-white mb-1">{template.title}</h4>
                <p className="text-xs text-neutral-400">{template.desc}</p>
              </div>
              <div className="mt-4 flex items-center justify-end text-xs font-semibold text-purple-300 gap-1">
                <span>{t.exploreNow}</span>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* قسم مشاريعي (My Projects) */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">{t.myProjects}</h2>
            <span className="text-xs text-neutral-400 font-semibold px-2 py-0.5 rounded-full bg-white/10">
              {projects.length}
            </span>
          </div>

          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onNewProject();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/25"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newProject}</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-white/15 bg-neutral-900/40 space-y-3">
            <Video className="w-10 h-10 text-neutral-500 mx-auto" />
            <p className="text-neutral-300 font-semibold text-sm">{t.noProjectsYet}</p>
            <p className="text-xs text-neutral-500">{t.startFirstProject}</p>
            <button
              onClick={onNewProject}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newProject}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between rounded-2xl bg-neutral-900 border border-white/10 overflow-hidden hover:border-purple-500/50 transition-all hover:shadow-xl hover:shadow-purple-500/10"
              >
                {/* Thumbnail Header */}
                <div
                  onClick={() => {
                    audioEngine.playSoundEffect('click');
                    onOpenProject(project);
                  }}
                  className="relative h-44 bg-neutral-950 overflow-hidden cursor-pointer"
                >
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900">
                      <Video className="w-8 h-8 text-neutral-600" />
                    </div>
                  )}

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-5 h-5 fill-white ltr:translate-x-0.5 rtl:-translate-x-0.5" />
                    </div>
                  </div>

                  {/* Ratio & Duration Badges */}
                  <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-md text-white border border-white/15">
                      {project.aspectRatio}
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 end-2.5 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/75 backdrop-blur-md text-[11px] font-semibold text-white">
                    <Clock className="w-3 h-3 text-neutral-400" />
                    <span>{Math.round(project.totalDuration || 10)} {t.seconds}</span>
                  </div>
                </div>

                {/* Info & Action Footer */}
                <div className="p-3.5 space-y-3">
                  <div
                    onClick={() => onOpenProject(project)}
                    className="cursor-pointer"
                  >
                    <h3 className="font-bold text-sm text-white truncate hover:text-purple-300 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                      {project.clips.length} {language === 'ar' ? 'مقاطع' : 'clips'} · {new Date(project.updatedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-2.5">
                    <button
                      onClick={() => onOpenProject(project)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-bold transition-colors"
                    >
                      {t.edit}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          audioEngine.playSoundEffect('click');
                          onDuplicateProject(project.id);
                        }}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                        title={t.duplicate}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          audioEngine.playSoundEffect('delete');
                          onDeleteProject(project.id);
                        }}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title={t.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
