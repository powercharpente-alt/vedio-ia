import React from 'react';
import { Film, Globe, Moon, Sun, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { SupportedLanguage, ActiveTab } from '../types';
import { translations } from '../i18n/translations';
import { audioEngine } from '../services/audioEngine';

interface NavbarProps {
  currentTab: ActiveTab;
  language: SupportedLanguage;
  isDark: boolean;
  onSelectTab: (tab: ActiveTab) => void;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onToggleTheme: () => void;
  projectTitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  language,
  isDark,
  onSelectTab,
  onChangeLanguage,
  onToggleTheme,
  projectTitle,
}) => {
  const t = translations[language];
  const isRTL = language === 'ar';

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-neutral-900/85 border-b border-white/10 px-4 py-2.5 transition-colors">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {/* Left side / Back or Brand */}
        <div className="flex items-center gap-2.5">
          {currentTab !== 'home' ? (
            <button
              onClick={() => {
                audioEngine.playSoundEffect('click');
                onSelectTab('home');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 active:scale-95 text-sm font-semibold transition-all"
              title={t.back}
            >
              {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{t.back}</span>
            </button>
          ) : (
            <div
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2 cursor-pointer select-none group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25 group-hover:scale-105 transition-transform">
                <Film className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-neutral-100 to-purple-300 bg-clip-text text-transparent">
                    VideoAI
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    <Sparkles className="w-2.5 h-2.5" /> AI
                  </span>
                </div>
                <span className="text-[11px] text-neutral-400 font-medium leading-none hidden sm:inline">
                  {language === 'ar' ? 'أبسط من كاب كات' : 'Simpler than CapCut'}
                </span>
              </div>
            </div>
          )}

          {projectTitle && currentTab === 'editor' && (
            <span className="text-xs text-neutral-400 font-medium truncate max-w-[140px] sm:max-w-[220px] hidden xs:inline">
              · {projectTitle}
            </span>
          )}
        </div>

        {/* Right side controls: Language, Theme */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="relative flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5 text-xs font-medium">
            <Globe className="w-3.5 h-3.5 mx-1.5 text-neutral-400" />
            <button
              onClick={() => {
                audioEngine.playSoundEffect('click');
                onChangeLanguage('ar');
              }}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'ar'
                  ? 'bg-purple-600 text-white font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              عربي
            </button>
            <button
              onClick={() => {
                audioEngine.playSoundEffect('click');
                onChangeLanguage('en');
              }}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'en'
                  ? 'bg-purple-600 text-white font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => {
                audioEngine.playSoundEffect('click');
                onChangeLanguage('fr');
              }}
              className={`px-2 py-1 rounded-lg transition-all ${
                language === 'fr'
                  ? 'bg-purple-600 text-white font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              FR
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => {
              audioEngine.playSoundEffect('click');
              onToggleTheme();
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-all active:scale-95"
            title={isDark ? t.lightMode : t.darkMode}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
