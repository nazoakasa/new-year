import { KakizomeScene, renderKakizomeFrame } from './kakizomeRenderer';

export interface RecordedVideo {
  blob: Blob;
  mimeType: string;
  extension: string;
}

export function isVideoRecordingSupported(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof MediaRecorder === 'undefined') return false;
  const testCanvas = document.createElement('canvas');
  return typeof testCanvas.captureStream === 'function';
}

function pickSupportedMimeType(): { mimeType: string; extension: string } {
  const candidates = [
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
    { mimeType: 'video/mp4', extension: 'mp4' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: '', extension: 'webm' };
}

export function recordKakizomeVideo(
  canvas: HTMLCanvasElement,
  scene: KakizomeScene,
  durationMs: number,
  onProgress?: (p: number) => void
): Promise<RecordedVideo> {
  return new Promise((resolve, reject) => {
    if (!isVideoRecordingSupported()) {
      reject(new Error('お使いのブラウザは動画書き出し（MediaRecorder）に対応していません。'));
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('描画コンテキストを取得できませんでした。'));
      return;
    }

    const { mimeType, extension } = pickSupportedMimeType();
    const stream = canvas.captureStream(30);
    const options: MediaRecorderOptions = mimeType
      ? { mimeType, videoBitsPerSecond: 2_500_000 }
      : { videoBitsPerSecond: 2_500_000 };

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch {
      recorder = new MediaRecorder(stream);
    }

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onerror = () => {
      stream.getTracks().forEach((track) => track.stop());
      reject(new Error('動画の録画中にエラーが発生しました。'));
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const resolvedMime = recorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunks, { type: resolvedMime });
      resolve({
        blob,
        mimeType: resolvedMime,
        extension: resolvedMime.includes('mp4') ? 'mp4' : extension,
      });
    };

    // Start frame-0 so the video opens on blank paper
    renderKakizomeFrame(ctx, scene, 0, true);
    recorder.start();

    const holdMs = 950;
    const totalMs = durationMs + holdMs;
    const startedAt = performance.now();

    const step = (now: number) => {
      const elapsed = now - startedAt;
      if (elapsed < durationMs) {
        const p = elapsed / durationMs;
        renderKakizomeFrame(ctx, scene, p, true);
        onProgress?.(p);
        window.requestAnimationFrame(step);
      } else if (elapsed < totalMs) {
        renderKakizomeFrame(ctx, scene, 1, false);
        onProgress?.(1);
        window.requestAnimationFrame(step);
      } else {
        renderKakizomeFrame(ctx, scene, 1, false);
        onProgress?.(1);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };

    window.requestAnimationFrame(step);
  });
}
