import { VideoClip, TextOverlay, AspectRatio } from '../types';

export interface RenderContextOptions {
  canvas: HTMLCanvasElement;
  currentTime: number;
  clips: VideoClip[];
  textOverlays: TextOverlay[];
  aspectRatio: AspectRatio;
  videoElementsMap?: Map<string, HTMLVideoElement>;
  imageElementsMap?: Map<string, HTMLImageElement>;
}

export class VideoRenderer {
  private imagesCache = new Map<string, HTMLImageElement>();

  public getAspectRatioDimensions(ratio: AspectRatio, targetWidth: number = 720): { width: number; height: number } {
    if (ratio === '9:16') {
      return { width: targetWidth, height: Math.round((targetWidth * 16) / 9) };
    }
    if (ratio === '16:9') {
      return { width: targetWidth, height: Math.round((targetWidth * 9) / 16) };
    }
    // 1:1
    return { width: targetWidth, height: targetWidth };
  }

  public preloadImage(url: string): Promise<HTMLImageElement> {
    if (this.imagesCache.has(url)) {
      return Promise.resolve(this.imagesCache.get(url)!);
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        this.imagesCache.set(url, img);
        resolve(img);
      };
      img.onerror = () => {
        // Fallback placeholder image
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(0, 0, 400, 400);
          ctx.fillStyle = '#a5b4fc';
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('VideoAI Media', 200, 200);
        }
        img.src = canvas.toDataURL();
        this.imagesCache.set(url, img);
        resolve(img);
      };
      img.src = url;
    });
  }

  public renderFrame(options: RenderContextOptions) {
    const { canvas, currentTime, clips, textOverlays } = options;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(0, 0, width, height);

    if (!clips || clips.length === 0) {
      this.renderEmptyState(ctx, width, height);
      return;
    }

    // Find current active clip based on cumulative durations
    let accumulatedTime = 0;
    let activeClip: VideoClip | null = null;
    let clipStartTime = 0;
    let clipIndex = 0;

    for (let i = 0; i < clips.length; i++) {
      const clip = clips[i];
      const clipDuration = clip.duration || 3;
      if (currentTime >= accumulatedTime && currentTime <= accumulatedTime + clipDuration) {
        activeClip = clip;
        clipStartTime = accumulatedTime;
        clipIndex = i;
        break;
      }
      accumulatedTime += clipDuration;
    }

    // If beyond last clip, hold last clip frame
    if (!activeClip && clips.length > 0) {
      activeClip = clips[clips.length - 1];
      clipStartTime = Math.max(0, accumulatedTime - (activeClip.duration || 3));
      clipIndex = clips.length - 1;
    }

    if (activeClip) {
      const clipProgress = Math.min(1, Math.max(0, (currentTime - clipStartTime) / (activeClip.duration || 3)));
      this.drawClipContent(ctx, activeClip, clipProgress, width, height, options.videoElementsMap);
    }

    // Render text overlays active at this time
    for (const overlay of textOverlays) {
      if (currentTime >= overlay.startTime && currentTime <= overlay.startTime + overlay.duration) {
        const textProgress = (currentTime - overlay.startTime) / overlay.duration;
        this.drawTextOverlay(ctx, overlay, textProgress, width, height);
      }
    }
  }

  private renderEmptyState(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.fillStyle = '#17171c';
    ctx.fillRect(0, 0, width, height);

    // Decorative grid pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Center icon & text
    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.arc(width / 2, height / 2 - 25, 36, 0, Math.PI * 2);
    ctx.fill();

    // Triangle play symbol
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const cx = width / 2 - 2;
    const cy = height / 2 - 25;
    ctx.moveTo(cx - 10, cy - 14);
    ctx.lineTo(cx + 16, cy);
    ctx.lineTo(cx - 10, cy + 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 20px "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('أضف وسائط لبدء الفيديو', width / 2, height / 2 + 40);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px "Cairo", sans-serif';
    ctx.fillText('انقر على "إضافة وسائط" بالأسفل', width / 2, height / 2 + 70);
  }

  private drawClipContent(
    ctx: CanvasRenderingContext2D,
    clip: VideoClip,
    progress: number,
    width: number,
    height: number,
    videoMap?: Map<string, HTMLVideoElement>
  ) {
    ctx.save();

    // Apply color filter
    if (clip.filter === 'vibrant') {
      ctx.filter = 'saturate(1.4) contrast(1.1)';
    } else if (clip.filter === 'cinematic') {
      ctx.filter = 'contrast(1.2) brightness(0.95) saturate(1.15)';
    } else if (clip.filter === 'warm') {
      ctx.filter = 'sepia(0.25) saturate(1.3) contrast(1.05)';
    } else if (clip.filter === 'bw') {
      ctx.filter = 'grayscale(1) contrast(1.25)';
    }

    // Dynamic Ken Burns Pan & Zoom animation
    let scale = 1.0;
    let translateX = 0;
    let translateY = 0;

    if (clip.transition === 'zoom') {
      scale = 1.0 + progress * 0.12; // gentle 12% zoom in
    } else if (clip.transition === 'slide') {
      translateX = (1 - progress) * -30;
    }

    ctx.translate(width / 2 + translateX, height / 2 + translateY);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);

    // If video element is available
    const videoEl = videoMap?.get(clip.id);
    if (clip.type === 'video' && videoEl && videoEl.readyState >= 2) {
      this.drawFittedMedia(ctx, videoEl, width, height);
    } else {
      // Draw image
      const img = this.imagesCache.get(clip.url);
      if (img && img.complete) {
        this.drawFittedMedia(ctx, img, width, height);
      } else {
        // Draw colored aesthetic background while loading or fallback
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, '#312e81');
        gradient.addColorStop(0.5, '#4c1d95');
        gradient.addColorStop(1, '#831843');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Preload for next tick
        this.preloadImage(clip.url);
      }
    }

    ctx.restore();
  }

  private drawFittedMedia(
    ctx: CanvasRenderingContext2D,
    media: HTMLImageElement | HTMLVideoElement,
    canvasW: number,
    canvasH: number
  ) {
    const mediaW = 'videoWidth' in media ? media.videoWidth || 640 : media.naturalWidth || 640;
    const mediaH = 'videoHeight' in media ? media.videoHeight || 360 : media.naturalHeight || 360;

    // Cover fit
    const canvasRatio = canvasW / canvasH;
    const mediaRatio = mediaW / mediaH;

    let drawW = canvasW;
    let drawH = canvasH;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > mediaRatio) {
      drawW = canvasW;
      drawH = canvasW / mediaRatio;
      offsetY = (canvasH - drawH) / 2;
    } else {
      drawH = canvasH;
      drawW = canvasH * mediaRatio;
      offsetX = (canvasW - drawW) / 2;
    }

    ctx.drawImage(media, offsetX, offsetY, drawW, drawH);
  }

  private drawTextOverlay(
    ctx: CanvasRenderingContext2D,
    overlay: TextOverlay,
    progress: number,
    canvasW: number,
    canvasH: number
  ) {
    ctx.save();

    const targetX = (overlay.x / 100) * canvasW;
    const targetY = (overlay.y / 100) * canvasH;

    // Animation scaling & opacity
    let opacity = 1.0;
    let scale = 1.0;

    if (overlay.animation === 'pop') {
      if (progress < 0.2) {
        scale = 0.6 + (progress / 0.2) * 0.45; // spring pop
      } else if (progress < 0.3) {
        scale = 1.05 - ((progress - 0.2) / 0.1) * 0.05;
      }
    } else if (overlay.animation === 'fade') {
      if (progress < 0.15) {
        opacity = progress / 0.15;
      } else if (progress > 0.85) {
        opacity = (1 - progress) / 0.15;
      }
    }

    ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
    ctx.translate(targetX, targetY);
    ctx.scale(scale, scale);

    const fontSize = overlay.fontSize || 24;
    ctx.font = `700 ${fontSize}px "Cairo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const metrics = ctx.measureText(overlay.text);
    const textWidth = metrics.width;
    const paddingX = 16;
    const paddingY = 8;
    const boxHeight = fontSize + paddingY * 2;
    const boxWidth = textWidth + paddingX * 2;

    // Background badge container
    if (overlay.backgroundColor) {
      ctx.fillStyle = overlay.backgroundColor;
      this.drawRoundedRect(ctx, -boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight, 10);
      ctx.fill();
    }

    // Text with subtle shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = overlay.color || '#ffffff';
    ctx.fillText(overlay.text, 0, 0);

    ctx.restore();
  }

  private drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // Record canvas video to downloadable WebM file
  public async exportVideo(
    clips: VideoClip[],
    textOverlays: TextOverlay[],
    aspectRatio: AspectRatio,
    onProgress: (pct: number) => void
  ): Promise<Blob> {
    const offscreenCanvas = document.createElement('canvas');
    const dims = this.getAspectRatioDimensions(aspectRatio, 720);
    offscreenCanvas.width = dims.width;
    offscreenCanvas.height = dims.height;

    // Ensure all images are preloaded
    for (const c of clips) {
      await this.preloadImage(c.url);
    }

    const totalDuration = clips.reduce((sum, c) => sum + (c.duration || 3), 0);
    const fps = 30;
    const totalFrames = Math.max(1, Math.round(totalDuration * fps));

    const stream = offscreenCanvas.captureStream(fps);
    const recordedChunks: Blob[] = [];

    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm';
    }

    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3000000 });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunks.push(e.data);
      }
    };

    return new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const finalBlob = new Blob(recordedChunks, { type: 'video/webm' });
        resolve(finalBlob);
      };

      recorder.onerror = (e) => {
        reject(e);
      };

      recorder.start();

      let frame = 0;
      const renderNextFrame = () => {
        if (frame >= totalFrames) {
          recorder.stop();
          return;
        }

        const currentTime = (frame / totalFrames) * totalDuration;
        this.renderFrame({
          canvas: offscreenCanvas,
          currentTime,
          clips,
          textOverlays,
          aspectRatio,
        });

        onProgress(Math.round((frame / totalFrames) * 100));
        frame++;
        requestAnimationFrame(renderNextFrame);
      };

      renderNextFrame();
    });
  }
}

export const videoRenderer = new VideoRenderer();
