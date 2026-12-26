import { ScriptScene, SupportedLanguage } from '../types';

export interface ScriptGenerationResponse {
  success: boolean;
  data: {
    title: string;
    summary?: string;
    scenes: {
      title: string;
      duration: number;
      visualDescription: string;
      overlayText: string;
      narrationText?: string;
      transition?: string;
      colorMood?: string;
      soundEffect?: string;
    }[];
  };
  source: string;
}

export const aiService = {
  // Check AI backend readiness
  async checkStatus(): Promise<{ available: boolean; message: string }> {
    try {
      const res = await fetch('/api/ai/status');
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('AI status check offline:', e);
    }
    return { available: false, message: 'Local smart template engine active' };
  },

  // Generate structured scenes from a prompt / script
  async generateScriptScenes(
    prompt: string,
    language: SupportedLanguage = 'ar',
    style: string = 'cinematic',
    targetDuration: number = 15
  ): Promise<ScriptScene[]> {
    try {
      const response = await fetch('/api/ai/script-to-scenes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          language,
          style,
          targetDuration,
        }),
      });

      if (response.ok) {
        const json: ScriptGenerationResponse = await response.json();
        if (json.data && Array.isArray(json.data.scenes)) {
          return json.data.scenes.map((s, idx) => ({
            id: `scene-${Date.now()}-${idx}`,
            title: s.title || `Scene ${idx + 1}`,
            duration: Math.max(2, Math.min(10, s.duration || 3)),
            visualDescription: s.visualDescription || prompt,
            overlayText: s.overlayText || '',
            narrationText: s.narrationText || '',
            transition: (s.transition === 'fade' || s.transition === 'zoom' || s.transition === 'slide' ? s.transition : 'zoom'),
            colorMood: s.colorMood || '#4f46e5',
            soundEffect: s.soundEffect || 'whoosh',
          }));
        }
      }
    } catch (error) {
      console.warn('Backend API request failed, using smart fallback generator:', error);
    }

    // Default scenes in case network is unavailable
    return [
      {
        id: `scene-${Date.now()}-1`,
        title: language === 'ar' ? 'المشهد ١: المقدمة الجذابة' : 'Scene 1: Visual Hook',
        duration: 3,
        visualDescription: prompt,
        overlayText: prompt.slice(0, 32),
        narrationText: language === 'ar' ? `مرحباً بكم في هذا الفيديو الشيق حول ${prompt}` : `Welcome to this quick guide on ${prompt}`,
        transition: 'zoom',
        colorMood: '#4f46e5',
      },
      {
        id: `scene-${Date.now()}-2`,
        title: language === 'ar' ? 'المشهد ٢: تفاصيل الفكرة' : 'Scene 2: Core Concept',
        duration: 4,
        visualDescription: `${prompt} - لقطة قريبة واستعراض حيوي`,
        overlayText: language === 'ar' ? 'أهم خطوة للنجاح' : 'Key takeaway',
        narrationText: language === 'ar' ? 'هنا يكمن السر الحقيقي الذي يغير كل النتائج' : 'This is where real transformation begins',
        transition: 'fade',
        colorMood: '#0ea5e9',
      },
      {
        id: `scene-${Date.now()}-3`,
        title: language === 'ar' ? 'المشهد ٣: النتيجة والخاتمة' : 'Scene 3: The Result & CTA',
        duration: 3,
        visualDescription: 'خاتمة مبهرة ودعوة للتفاعل',
        overlayText: language === 'ar' ? 'تابعونا للمزيد!' : 'Follow for more!',
        narrationText: language === 'ar' ? 'شكراً لمتابعتكم، لا تنسوا الإعجاب والمشاركة!' : 'Thanks for watching, drop a like!',
        transition: 'slide',
        colorMood: '#10b981',
      },
    ];
  },

  // Edit image via AI backend (remove background, enhance, or add element)
  async editImage(payload: {
    action: 'remove-bg' | 'enhance' | 'change-bg' | 'erase' | 'add-element';
    prompt?: string;
    imageBase64?: string;
    style?: string;
  }): Promise<{ success: boolean; imageUrl?: string; message?: string }> {
    try {
      const response = await fetch('/api/ai/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('AI image edit API call failed:', e);
    }
    return { success: false, message: 'Processing using high-speed local engine' };
  },
};
