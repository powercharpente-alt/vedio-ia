import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { VideoEditorView } from './components/VideoEditor/VideoEditorView';
import { TextToVideoView } from './components/TextToVideo/TextToVideoView';
import { PhotoToVideoView } from './components/PhotoToVideo/PhotoToVideoView';
import { PhotoEditorView } from './components/PhotoEditor/PhotoEditorView';
import { ActiveTab, SupportedLanguage, VideoProject } from './types';
import { projectStorage } from './services/storage';

export default function App() {
  const [currentTab, setCurrentTab] = useState<ActiveTab>('home');
  const [language, setLanguage] = useState<SupportedLanguage>('ar');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [activeProject, setActiveProject] = useState<VideoProject | null>(null);

  // Load projects from storage on mount
  useEffect(() => {
    const loaded = projectStorage.getProjects();
    setProjects(loaded);
  }, []);

  // Update HTML document direction and lang attribute whenever language changes
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  // Update dark mode class on document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleOpenProject = (project: VideoProject) => {
    setActiveProject(project);
    setCurrentTab('editor');
  };

  const handleNewProject = () => {
    const newProj = projectStorage.createNewBlankProject('9:16');
    setProjects(projectStorage.getProjects());
    setActiveProject(newProj);
    setCurrentTab('editor');
  };

  const handleSaveProject = (updated: VideoProject) => {
    projectStorage.saveOrUpdateProject(updated);
    setActiveProject(updated);
    setProjects(projectStorage.getProjects());
  };

  const handleDeleteProject = (id: string) => {
    const updated = projectStorage.deleteProject(id);
    setProjects(updated);
    if (activeProject?.id === id) {
      setActiveProject(null);
    }
  };

  const handleDuplicateProject = (id: string) => {
    projectStorage.duplicateProject(id);
    setProjects(projectStorage.getProjects());
  };

  const handleOpenGeneratedProject = (project: VideoProject) => {
    projectStorage.saveOrUpdateProject(project);
    setProjects(projectStorage.getProjects());
    setActiveProject(project);
    setCurrentTab('editor');
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-100 text-neutral-900'
    }`}>
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        language={language}
        isDark={isDark}
        onSelectTab={setCurrentTab}
        onChangeLanguage={setLanguage}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        projectTitle={activeProject?.title}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {currentTab === 'home' && (
          <HomeView
            language={language}
            projects={projects}
            onOpenProject={handleOpenProject}
            onNewProject={handleNewProject}
            onSelectTab={setCurrentTab}
            onDeleteProject={handleDeleteProject}
            onDuplicateProject={handleDuplicateProject}
          />
        )}

        {currentTab === 'editor' && activeProject && (
          <VideoEditorView
            language={language}
            project={activeProject}
            onSaveProject={handleSaveProject}
            onBackToHome={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'text-to-video' && (
          <TextToVideoView
            language={language}
            onOpenProjectInEditor={handleOpenGeneratedProject}
            onBackToHome={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'photos-to-video' && (
          <PhotoToVideoView
            language={language}
            onOpenProjectInEditor={handleOpenGeneratedProject}
            onBackToHome={() => setCurrentTab('home')}
          />
        )}

        {currentTab === 'photo-editor' && (
          <PhotoEditorView
            language={language}
            onSendToVideoEditor={handleOpenGeneratedProject}
            onBackToHome={() => setCurrentTab('home')}
          />
        )}
      </main>
    </div>
  );
}
