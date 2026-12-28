import { Check, Copy, Download, Film, Pause, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildKakizomeScene,
  KAKIZOME_HEIGHT,
  KAKIZOME_WIDTH,
  renderKakizomeFrame,
} from '../../lib/kakizomeRenderer';
import { isVideoRecordingSupported, recordKakizomeVideo } from '../../lib/kakizomeVideo';
import { KakizomeConfig, KakizomeSpeed } from '../../types';

interface KakizomeCanvasProps {
  config: KakizomeConfig;
  reading?: string;
  meaning?: string;
  playTrigger: number;
  speed: KakizomeSpeed;
  onSpeedChange: (speed: KakizomeSpeed) => void;
}

const SPEED_DURATION_MS: Record<KakizomeSpeed, number> = {
  slow: 6200,
  normal: 3800,
  fast: 1900,
};

const SPEED_OPTIONS: Array<{ id: KakizomeSpeed; label: string }> = [
  { id: 'slow', label: 'じっくり' },
  { id: 'normal', label: '普通' },
  { id: 'fast', label: '爆速' },
];

export function KakizomeCanvas({
  config,
  reading,
  meaning,
  playTrigger,
  speed,
  onSpeedChange,
}: KakizomeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef<number>(1);
  const lastFrameTimeRef = useRef<number | null>(null);

  const [fontsVersion, setFontsVersion] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [progress, setProgress] = useState(1);
  const [copied, setCopied] = useState(false);

  const videoSupported = useMemo(() => isVideoRecordingSupported(), []);

  // Wait for Yuji Syuku / Shippori Mincho once, then rebuild offscreen glyph sprites
  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      Promise.allSettled([
        document.fonts.load('400 180px "Yuji Syuku"'),
        document.fonts.load('700 64px "Shippori Mincho"'),
        document.fonts.ready,
      ]).then(() => {
        if (!active) return;
        setFontsVersion((v) => v + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  // Rebuild deterministic scene whenever config or loaded fonts change
  const scene = useMemo(() => {
    void fontsVersion;
    return buildKakizomeScene(config);
  }, [config, fontsVersion]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameTimeRef.current = null;
  }, []);

  const drawAt = useCallback(
    (p: number, showBrush: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderKakizomeFrame(ctx, scene, p, showBrush);
    },
    [scene]
  );

  // Sync canvas frame when scene updates and animation is paused/stopped
  useEffect(() => {
    if (!isPlaying && !isRecording) {
      drawAt(progressRef.current, progressRef.current < 0.99);
    }
  }, [scene, isPlaying, isRecording, drawAt]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying || isRecording) {
      stopRaf();
      return;
    }

    const durationMs = SPEED_DURATION_MS[speed];
    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const delta = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;

      const next = Math.min(1, progressRef.current + delta / durationMs);
      progressRef.current = next;
      setProgress(next);
      drawAt(next, next < 0.97);

      if (next >= 1) {
        setIsPlaying(false);
        stopRaf();
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return stopRaf;
  }, [isPlaying, isRecording, speed, drawAt, stopRaf]);

  const startFromBeginning = useCallback(() => {
    if (isRecording) return;
    stopRaf();
    progressRef.current = 0;
    setProgress(0);
    setRecordError(null);
    drawAt(0, true);
    setIsPlaying(true);
  }, [isRecording, stopRaf, drawAt]);

  // Auto-play when parent bumps playTrigger (e.g. "お題を自動生成")
  const prevTriggerRef = useRef(playTrigger);
  useEffect(() => {
    if (playTrigger !== prevTriggerRef.current) {
      prevTriggerRef.current = playTrigger;
      startFromBeginning();
    }
  }, [playTrigger, startFromBeginning]);

  const handleTogglePlay = () => {
    if (isRecording) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (progressRef.current >= 0.99) {
      startFromBeginning();
    } else {
      setIsPlaying(true);
    }
  };

  const handleScrub = (val: number) => {
    if (isRecording) return;
    setIsPlaying(false);
    stopRaf();
    progressRef.current = val;
    setProgress(val);
    drawAt(val, val < 0.97);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Render spotless finished frame before saving PNG
    drawAt(1, false);
    const safeName = (config.phrase.trim() || 'kakizome').replace(/[^\p{L}\p{N}_-]/gu, '');
    const link = document.createElement('a');
    link.download = `書き初め_${safeName || '令和九年'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    // Restore visual state if paused midway
    if (progressRef.current < 1) {
      drawAt(progressRef.current, progressRef.current < 0.97);
    }
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    setIsPlaying(false);
    stopRaf();
    setRecordError(null);
    setIsRecording(true);
    progressRef.current = 0;
    setProgress(0);

    try {
      const recorded = await recordKakizomeVideo(
        canvas,
        scene,
        SPEED_DURATION_MS[speed],
        (p) => {
          progressRef.current = p;
          setProgress(p);
        }
      );

      const safeName = (config.phrase.trim() || 'kakizome').replace(/[^\p{L}\p{N}_-]/gu, '');
      const url = URL.createObjectURL(recorded.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `書き初め_${safeName || '令和九年'}.${recorded.extension}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setRecordError(
        err instanceof Error ? err.message : '動画の保存に失敗しました。'
      );
      drawAt(1, false);
      progressRef.current = 1;
      setProgress(1);
    } finally {
      setIsRecording(false);
    }
  };

  const handleCopyPhrase = async () => {
    try {
      const text = config.subText.trim()
        ? `${config.phrase.trim()}（${config.subText.trim()}）`
        : config.phrase.trim();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Live Canvas Stage */}
      <div className="bg-[#ECE6DB] border border-[#D8D1C6] p-5 sm:p-7 flex flex-col items-center justify-center">
        <div className="w-full max-w-[400px] hanshi-shadow bg-[#FCFAF6]">
          <canvas
            ref={canvasRef}
            width={KAKIZOME_WIDTH}
            height={KAKIZOME_HEIGHT}
            aria-label={`書き初め動画キャンバス：${config.phrase || '初日の出'}`}
            className="w-full h-auto block"
          />
        </div>

        {/* Playback Transport Bar */}
        <div className="w-full max-w-[400px] mt-4 pt-3.5 border-t border-[#D6CEC0] flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={isRecording}
              aria-label={isPlaying ? '一時停止' : '再生'}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF8F3] rounded-[3px] hover:bg-[#33302C] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRecording ? '録画中…' : isPlaying ? '停止' : progress >= 0.99 ? '最初から再生' : '再生'}</span>
            </button>

            <button
              type="button"
              onClick={startFromBeginning}
              disabled={isRecording}
              title="最初から書き直す"
              aria-label="最初から書き直す"
              className="inline-flex items-center justify-center w-8 h-8 bg-white border border-[#D8D1C6] text-[#1C1917] rounded-[3px] hover:border-[#1C1917] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="flex-1 flex items-center gap-2 min-w-0">
              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={progress}
                disabled={isRecording}
                aria-label="執筆の進捗"
                onChange={(e) => handleScrub(Number(e.target.value))}
                className="w-full accent-[#991B1B] cursor-pointer"
              />
              <span className="font-mono-num text-[11px] text-[#57534E] w-9 text-right shrink-0">
                {Math.round(progress * 100)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1" role="group" aria-label="筆運びの速さ">
              <span className="text-[11px] text-[#57534E] mr-1">速度：</span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isRecording}
                  onClick={() => onSpeedChange(opt.id)}
                  className={`px-2 py-1 text-[11px] rounded-[2px] border transition-colors cursor-pointer whitespace-nowrap ${
                    speed === opt.id
                      ? 'border-[#1C1917] bg-white text-[#1C1917] font-medium'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {isRecording && (
              <span className="text-[11px] text-[#991B1B] font-medium whitespace-nowrap">
                動画を書き出し中…
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Phrase caption & export bar */}
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          {reading && (
            <p className="text-xs text-[#991B1B] font-medium mb-0.5">
              {reading}
            </p>
          )}
          <p className="text-xs text-[#57534E] leading-relaxed">
            {meaning || '自由に入力した言葉を半紙に縦書きで清書しました。'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportVideo}
            disabled={isRecording || !videoSupported}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#991B1B] text-[#FBF8F3] rounded-[3px] hover:bg-[#7F1D1D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Film className="w-3.5 h-3.5" />
            <span>{isRecording ? '動画を作成中…' : '動画を保存'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isRecording}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D1C6] text-[#1C1917] rounded-[3px] hover:border-[#1C1917] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>画像を保存</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPhrase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D1C6] text-[#1C1917] rounded-[3px] hover:border-[#1C1917] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'コピー済' : '言葉を写す'}</span>
          </button>
        </div>

        {!videoSupported && (
          <p className="text-xs text-[#78716C]">
            ※お使いの環境は動画保存に未対応のため、画面上での再生とPNG保存をご利用ください。
          </p>
        )}
        {recordError && (
          <p className="text-xs text-[#991B1B]">{recordError}</p>
        )}
      </div>
    </div>
  );
}
