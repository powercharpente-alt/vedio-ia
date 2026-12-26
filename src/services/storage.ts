import { VideoProject } from '../types';
import { SAMPLE_IMAGES, SAMPLE_VIDEOS, PRESET_AUDIO_TRACKS } from '../components/SampleMedia';

const STORAGE_KEY = 'videoai_user_projects_v1';

const INITIAL_PROJECTS: VideoProject[] = [
  {
    id: 'proj-sample-1',
    title: 'فيديو ريلز سينمائي سريع',
    description: 'مشروع تيك توك وريلز جاهز بموسيقى حماسية وانتقالات ناعمة',
    aspectRatio: '9:16',
    createdAt: Date.now() - 3600000 * 2,
    updatedAt: Date.now() - 1800000,
    thumbnailUrl: SAMPLE_IMAGES[0].url,
    totalDuration: 12,
    audioTrack: PRESET_AUDIO_TRACKS[0],
    clips: [
      {
        id: 'clip-1',
        type: 'image',
        title: 'شروق الجبال',
        url: SAMPLE_IMAGES[0].url,
        thumbnailUrl: SAMPLE_IMAGES[0].url,
        duration: 4,
        volume: 0,
        transition: 'zoom',
        filter: 'vibrant',
      },
      {
        id: 'clip-2',
        type: 'video',
        title: 'تدفق الحيوية',
        url: SAMPLE_VIDEOS[0].url,
        thumbnailUrl: SAMPLE_VIDEOS[0].thumbnailUrl,
        duration: 4,
        volume: 80,
        transition: 'slide',
        filter: 'cinematic',
      },
      {
        id: 'clip-3',
        type: 'image',
        title: 'أضواء المدينة',
        url: SAMPLE_IMAGES[1].url,
        thumbnailUrl: SAMPLE_IMAGES[1].url,
        duration: 4,
        volume: 0,
        transition: 'fade',
        filter: 'vibrant',
      },
    ],
    textOverlays: [
      {
        id: 'txt-1',
        text: 'ابدأ يومك بشغف 🚀',
        startTime: 0.5,
        duration: 3,
        x: 50,
        y: 35,
        fontSize: 26,
        color: '#ffffff',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        animation: 'pop',
      },
      {
        id: 'txt-2',
        text: 'لا تتوقف عن المحاولة ✨',
        startTime: 4.5,
        duration: 3.5,
        x: 50,
        y: 75,
        fontSize: 24,
        color: '#facc15',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        animation: 'fade',
      },
      {
        id: 'txt-3',
        text: 'تابعنا للمزيد من الإلهام',
        startTime: 8.5,
        duration: 3.5,
        x: 50,
        y: 50,
        fontSize: 22,
        color: '#38bdf8',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        animation: 'pop',
      },
    ],
  },
  {
    id: 'proj-sample-2',
    title: 'إعلان فنجان القهوة العصري',
    description: 'فيديو ترويجي لمنتج مع مؤثرات جمالية',
    aspectRatio: '1:1',
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 43200000,
    thumbnailUrl: SAMPLE_IMAGES[2].url,
    totalDuration: 7,
    audioTrack: PRESET_AUDIO_TRACKS[1],
    clips: [
      {
        id: 'clip-201',
        type: 'image',
        title: 'مذاق الصباح',
        url: SAMPLE_IMAGES[2].url,
        thumbnailUrl: SAMPLE_IMAGES[2].url,
        duration: 3.5,
        volume: 0,
        transition: 'zoom',
        filter: 'warm',
      },
      {
        id: 'clip-202',
        type: 'image',
        title: 'أمواج الشاطئ',
        url: SAMPLE_IMAGES[4].url,
        thumbnailUrl: SAMPLE_IMAGES[4].url,
        duration: 3.5,
        volume: 0,
        transition: 'fade',
        filter: 'vibrant',
      },
    ],
    textOverlays: [
      {
        id: 'txt-201',
        text: 'المذاق الذي يستحق يومك ☕',
        startTime: 0.5,
        duration: 3,
        x: 50,
        y: 45,
        fontSize: 24,
        color: '#ffffff',
        backgroundColor: 'rgba(67, 20, 7, 0.8)',
        animation: 'pop',
      },
    ],
  },
];

export const projectStorage = {
  getProjects(): VideoProject[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to read projects from localStorage:', e);
    }
    // Return sample projects initially and save them
    projectStorage.saveProjects(INITIAL_PROJECTS);
    return INITIAL_PROJECTS;
  },

  saveProjects(projects: VideoProject[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (e) {
      console.warn('Failed to save projects to localStorage:', e);
    }
  },

  getProjectById(id: string): VideoProject | null {
    const all = this.getProjects();
    return all.find((p) => p.id === id) || null;
  },

  saveOrUpdateProject(project: VideoProject): void {
    const all = this.getProjects();
    const index = all.findIndex((p) => p.id === project.id);
    const updated = { ...project, updatedAt: Date.now() };

    // Calculate total duration
    const totalDuration = updated.clips.reduce((sum, c) => sum + (c.duration || 3), 0);
    updated.totalDuration = totalDuration;

    if (!updated.thumbnailUrl && updated.clips.length > 0) {
      updated.thumbnailUrl = updated.clips[0].thumbnailUrl || updated.clips[0].url;
    }

    if (index >= 0) {
      all[index] = updated;
    } else {
      all.unshift(updated);
    }
    this.saveProjects(all);
  },

  deleteProject(id: string): VideoProject[] {
    const all = this.getProjects().filter((p) => p.id !== id);
    this.saveProjects(all);
    return all;
  },

  duplicateProject(id: string): VideoProject | null {
    const orig = this.getProjectById(id);
    if (!orig) return null;
    const duplicated: VideoProject = {
      ...orig,
      id: `proj-${Date.now()}`,
      title: `${orig.title} (نسخة)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.saveOrUpdateProject(duplicated);
    return duplicated;
  },

  createNewBlankProject(aspectRatio: '9:16' | '16:9' | '1:1' = '9:16'): VideoProject {
    const newProj: VideoProject = {
      id: `proj-${Date.now()}`,
      title: 'مشروع جديد بدون عنوان',
      aspectRatio,
      clips: [],
      textOverlays: [],
      audioTrack: PRESET_AUDIO_TRACKS[0],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.saveOrUpdateProject(newProj);
    return newProj;
  },
};
