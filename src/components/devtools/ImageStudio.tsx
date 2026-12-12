import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Image as ImageIcon,
  Upload,
  Download,
  Scissors,
  Maximize2,
  RefreshCw,
  Sliders,
  Palette,
  Check,
  Sparkles,
  Eye,
  Layers,
  Wand2,
  Lock,
  Unlock,
  RotateCcw
} from 'lucide-react';

type ImageTab = 'resize' | 'bg-remove';

interface SizePreset {
  label: string;
  width: number;
  height: number;
  desc: string;
}

const PRESETS: SizePreset[] = [
  { label: 'YouTube Thumbnail', width: 1280, height: 720, desc: '16:9 HD' },
  { label: 'Instagram Post', width: 1080, height: 1080, desc: '1:1 Square' },
  { label: 'Instagram Story / Reel', width: 1080, height: 1920, desc: '9:16 Vertical' },
  { label: 'Facebook Cover', width: 820, height: 312, desc: 'Header Banner' },
  { label: 'Passport Photo (2x2)', width: 600, height: 600, desc: 'Official Photo' },
  { label: 'Profile Avatar', width: 400, height: 400, desc: 'Social Avatar' },
  { label: 'Full HD Wallpaper', width: 1920, height: 1080, desc: '1080p Desktop' },
];

const GRADIENTS = [
  { name: 'Neon Cyberpunk', value: 'linear-gradient(135deg, #00f5ff 0%, #a855f7 100%)' },
  { name: 'Midnight Cyan', value: 'linear-gradient(135deg, #030712 0%, #00f5ff 100%)' },
  { name: 'Sunset Aura', value: 'linear-gradient(135deg, #f97316 0%, #e11d48 100%)' },
  { name: 'Electric Violet', value: 'linear-gradient(135deg, #6366f1 0%, #d946ef 100%)' },
  { name: 'Emerald Abyss', value: 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)' },
  { name: 'Dark Slate Studio', value: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }
];

export const ImageStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ImageTab>('resize');

  // ── Common Image Upload ──
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [origWidth, setOrigWidth] = useState<number>(0);
  const [origHeight, setOrigHeight] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Resize States ──
  const [targetWidth, setTargetWidth] = useState<number>(800);
  const [targetHeight, setTargetHeight] = useState<number>(600);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [quality, setQuality] = useState<number>(90);
  const [resizedPreviewUrl, setResizedPreviewUrl] = useState<string | null>(null);
  const [resizedSizeFormatted, setResizedSizeFormatted] = useState<string>('');

  // ── Background Remover States ──
  const [tolerance, setTolerance] = useState<number>(35);
  const [feather, setFeather] = useState<number>(2);
  const [keyColor, setKeyColor] = useState<{ r: number; g: number; b: number } | null>(null);
  const [bgMode, setBgMode] = useState<'transparent' | 'solid' | 'gradient' | 'image'>('transparent');
  const [solidColor, setSolidColor] = useState<string>('#ffffff');
  const [selectedGradient, setSelectedGradient] = useState<string>(GRADIENTS[0].value);
  const [customBgImage, setCustomBgImage] = useState<HTMLImageElement | null>(null);
  const [isProcessingBg, setIsProcessingBg] = useState<boolean>(false);
  const [bgRemovedUrl, setBgRemovedUrl] = useState<string | null>(null);
  const [compareSplit, setCompareSplit] = useState<number>(50);

  const customBgInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ── Cleanup URLs ──
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resizedPreviewUrl) URL.revokeObjectURL(resizedPreviewUrl);
      if (bgRemovedUrl) URL.revokeObjectURL(bgRemovedUrl);
    };
  }, []);

  // ── Load Image ──
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setOriginalImage(img);
        setOriginalUrl(url);
        setFileName(file.name);
        setOrigWidth(img.width);
        setOrigHeight(img.height);
        setTargetWidth(img.width);
        setTargetHeight(img.height);
        // Default sample top-left pixel as background candidate
        sampleCornerColor(img);
      };
      img.src = url;
    }
  };

  const sampleCornerColor = (img: HTMLImageElement) => {
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      setKeyColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
    }
  };

  // ── Handle Width / Height changes with aspect ratio lock ──
  const handleWidthChange = (w: number) => {
    setTargetWidth(w);
    if (lockAspectRatio && origWidth > 0) {
      const ratio = origHeight / origWidth;
      setTargetHeight(Math.round(w * ratio));
    }
  };

  const handleHeightChange = (h: number) => {
    setTargetHeight(h);
    if (lockAspectRatio && origHeight > 0) {
      const ratio = origWidth / origHeight;
      setTargetWidth(Math.round(h * ratio));
    }
  };

  const applyPreset = (preset: SizePreset) => {
    setTargetWidth(preset.width);
    setTargetHeight(preset.height);
  };

  const applyScale = (percent: number) => {
    if (origWidth > 0 && origHeight > 0) {
      setTargetWidth(Math.round((origWidth * percent) / 100));
      setTargetHeight(Math.round((origHeight * percent) / 100));
    }
  };

  // ── Perform Resize ──
  const executeResize = useCallback(() => {
    if (!originalImage) return;
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(originalImage, 0, 0, targetWidth, targetHeight);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        if (resizedPreviewUrl) URL.revokeObjectURL(resizedPreviewUrl);
        const url = URL.createObjectURL(blob);
        setResizedPreviewUrl(url);
        setResizedSizeFormatted((blob.size / 1024).toFixed(1) + ' KB');
      },
      exportFormat,
      quality / 100
    );
  }, [originalImage, targetWidth, targetHeight, exportFormat, quality]);

  useEffect(() => {
    if (originalImage && activeTab === 'resize') {
      executeResize();
    }
  }, [originalImage, targetWidth, targetHeight, exportFormat, quality, activeTab, executeResize]);

  // ── Background Removal Engine ──
  const executeBackgroundRemoval = useCallback(() => {
    if (!originalImage) return;
    setIsProcessingBg(true);

    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsProcessingBg(false);
      return;
    }

    // 1. Draw subject on temp canvas to read pixels
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = originalImage.width;
    tempCanvas.height = originalImage.height;
    const tempCtx = tempCanvas.getContext('2d')!;
    tempCtx.drawImage(originalImage, 0, 0);

    const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const data = imgData.data;

    // Use current key color or corner sample
    const targetR = keyColor ? keyColor.r : data[0];
    const targetG = keyColor ? keyColor.g : data[1];
    const targetB = keyColor ? keyColor.b : data[2];

    const maxDist = (tolerance / 100) * 441.67; // max euclidean distance in RGB is sqrt(255^2*3) = 441.67

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const dist = Math.sqrt(
        (r - targetR) * (r - targetR) +
        (g - targetG) * (g - targetG) +
        (b - targetB) * (b - targetB)
      );

      if (dist < maxDist) {
        // Pixel matches background color -> make transparent with soft feather
        const alphaFactor = Math.max(0, (dist - (maxDist - feather * 10)) / (feather * 10 || 1));
        data[i + 3] = Math.round(data[i + 3] * Math.min(1, Math.max(0, alphaFactor)));
      }
    }

    tempCtx.putImageData(imgData, 0, 0);

    // 2. Composite onto new background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bgMode === 'solid') {
      ctx.fillStyle = solidColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgMode === 'gradient') {
      // Parse gradient colors or use preset
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      if (selectedGradient.includes('#00f5ff')) {
        grad.addColorStop(0, '#00f5ff');
        grad.addColorStop(1, '#a855f7');
      } else if (selectedGradient.includes('#f97316')) {
        grad.addColorStop(0, '#f97316');
        grad.addColorStop(1, '#e11d48');
      } else if (selectedGradient.includes('#6366f1')) {
        grad.addColorStop(0, '#6366f1');
        grad.addColorStop(1, '#d946ef');
      } else if (selectedGradient.includes('#064e3b')) {
        grad.addColorStop(0, '#064e3b');
        grad.addColorStop(1, '#10b981');
      } else {
        grad.addColorStop(0, '#030712');
        grad.addColorStop(1, '#00f5ff');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgMode === 'image' && customBgImage) {
      ctx.drawImage(customBgImage, 0, 0, canvas.width, canvas.height);
    }

    // 3. Draw cut-out subject on top
    ctx.drawImage(tempCanvas, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        if (bgRemovedUrl) URL.revokeObjectURL(bgRemovedUrl);
        const url = URL.createObjectURL(blob);
        setBgRemovedUrl(url);
      }
      setIsProcessingBg(false);
    }, 'image/png');
  }, [originalImage, keyColor, tolerance, feather, bgMode, solidColor, selectedGradient, customBgImage]);

  useEffect(() => {
    if (originalImage && activeTab === 'bg-remove') {
      executeBackgroundRemoval();
    }
  }, [originalImage, keyColor, tolerance, feather, bgMode, solidColor, selectedGradient, customBgImage, activeTab, executeBackgroundRemoval]);

  // ── Magic Wand Color Picker Click on Canvas ──
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!originalImage) return;
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = originalImage.width / rect.width;
    const scaleY = originalImage.height / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const temp = document.createElement('canvas');
    temp.width = originalImage.width;
    temp.height = originalImage.height;
    const ctx = temp.getContext('2d');
    if (ctx) {
      ctx.drawImage(originalImage, 0, 0);
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      setKeyColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
    }
  };

  // ── Handle Custom Background Image ──
  const handleCustomBgSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setCustomBgImage(img);
        setBgMode('image');
      };
      img.src = url;
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-cyan-500/30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Picture Tools Studio
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Resize & BG Remover
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              High-precision image resizing with social media presets, plus instant background removal and color/gradient changer.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setActiveTab('resize')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'resize' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Picture Resizer</span>
          </button>
          <button
            onClick={() => setActiveTab('bg-remove')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'bg-remove' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Remove & Change BG</span>
          </button>
        </div>
      </div>

      {/* Upload Banner if no image loaded */}
      {!originalImage && (
        <div className="p-8 rounded-3xl glass-card text-center space-y-4 border-2 border-dashed border-slate-700 hover:border-cyan-400 transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 mx-auto flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <Upload className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto">
            <h4 className="text-base font-bold text-white">Upload Your Picture to Begin</h4>
            <p className="text-xs text-slate-400 mt-1">
              Supports PNG, JPG, JPEG, and WEBP formats with instant local browser processing. Zero server upload.
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-neon-primary px-6 py-3 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-glow-cyan"
          >
            <Upload className="w-4 h-4" />
            <span>Choose Image File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 1. RESIZE MODE */}
      {/* ──────────────────────────────────────────────────────────── */}
      {originalImage && activeTab === 'resize' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  Dimension Settings
                </span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  Change Photo
                </button>
              </div>

              {/* Original Info */}
              <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400">Original Dimensions:</span>
                <span className="text-cyan-300 font-mono font-bold">{origWidth} × {origHeight} px</span>
              </div>

              {/* Width & Height Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Width (px)</label>
                  <input
                    type="number"
                    value={targetWidth}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Height (px)</label>
                  <input
                    type="number"
                    value={targetHeight}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Lock Aspect Ratio Toggle */}
              <button
                onClick={() => setLockAspectRatio(!lockAspectRatio)}
                className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                  lockAspectRatio
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {lockAspectRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{lockAspectRatio ? 'Aspect Ratio Locked (Proportional)' : 'Aspect Ratio Unlocked (Free)'}</span>
              </button>

              {/* Scale Percentage Shortcuts */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Quick Scale Scale</label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[25, 50, 75, 100, 150].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => applyScale(pct)}
                      className="py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono font-bold transition-colors"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Presets */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Social Media Presets</label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => applyPreset(p)}
                      className="w-full p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 text-left flex items-center justify-between text-xs transition-colors"
                    >
                      <div>
                        <span className="font-semibold text-slate-200 block">{p.label}</span>
                        <span className="text-[10px] text-slate-500">{p.desc}</span>
                      </div>
                      <span className="text-[11px] font-mono text-cyan-400 font-bold">{p.width} × {p.height}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Format & Quality */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Format</label>
                    <select
                      value={exportFormat}
                      onChange={(e) => setExportFormat(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="image/png">PNG (Lossless)</option>
                      <option value="image/jpeg">JPEG (Compact)</option>
                      <option value="image/webp">WEBP (Modern Web)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">
                      Quality: {quality}%
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer mt-2"
                    />
                  </div>
                </div>

                {resizedPreviewUrl && (
                  <a
                    href={resizedPreviewUrl}
                    download={`resized-${targetWidth}x${targetHeight}-${fileName}`}
                    className="w-full btn-neon-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Resized Image ({resizedSizeFormatted})</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Preview Column */}
          <div className="lg:col-span-7">
            <div className="p-5 rounded-2xl glass-card flex flex-col items-center justify-center min-h-[460px]">
              <div className="w-full flex items-center justify-between text-xs text-slate-400 mb-3 border-b border-slate-800 pb-2">
                <span>Output Dimension: <strong className="text-cyan-400">{targetWidth} × {targetHeight} px</strong></span>
                <span>Format: <strong className="text-white uppercase">{exportFormat.split('/')[1]}</strong></span>
              </div>

              <div className="w-full max-h-[420px] rounded-xl overflow-hidden bg-[#02050E] border border-slate-800 flex items-center justify-center p-3 relative">
                {resizedPreviewUrl ? (
                  <img
                    src={resizedPreviewUrl}
                    alt="Resized Preview"
                    className="max-h-[380px] w-auto max-w-full object-contain rounded-lg shadow-xl"
                  />
                ) : (
                  <div className="text-xs text-slate-500">Processing preview...</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 2. BACKGROUND REMOVER & CHANGER */}
      {/* ──────────────────────────────────────────────────────────── */}
      {originalImage && activeTab === 'bg-remove' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Background Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-cyan-400" />
                  Cutout & Tolerance
                </span>
                {keyColor && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <span className="text-slate-500">Sample:</span>
                    <span
                      className="w-4 h-4 rounded-full border border-slate-600 inline-block"
                      style={{ backgroundColor: `rgb(${keyColor.r},${keyColor.g},${keyColor.b})` }}
                    />
                  </div>
                )}
              </div>

              {/* Sliders */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-semibold">Tolerance / Color Distance</span>
                    <span className="text-cyan-400 font-mono font-bold">{tolerance}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Higher values remove wider shade variations. Lower values keep close edges.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-semibold">Edge Smoothing (Feather)</span>
                    <span className="text-cyan-400 font-mono font-bold">{feather} px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="6"
                    value={feather}
                    onChange={(e) => setFeather(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Magic Wand Hint */}
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300 flex items-start gap-2">
                <Wand2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-cyan-400" />
                <p className="leading-relaxed">
                  <strong>Magic Wand Tool:</strong> Click directly on the image on the right to select the exact background color to remove!
                </p>
              </div>

              {/* Background Replacement Options */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-cyan-400" />
                  New Background Replacement
                </span>

                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setBgMode('transparent')}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border transition-all ${
                      bgMode === 'transparent'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Transparent
                  </button>
                  <button
                    onClick={() => setBgMode('solid')}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border transition-all ${
                      bgMode === 'solid'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    onClick={() => setBgMode('gradient')}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border transition-all ${
                      bgMode === 'gradient'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Gradient
                  </button>
                  <button
                    onClick={() => {
                      setBgMode('image');
                      customBgInputRef.current?.click();
                    }}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border transition-all ${
                      bgMode === 'image'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Custom BG
                  </button>
                </div>

                <input
                  ref={customBgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCustomBgSelect}
                  className="hidden"
                />

                {/* Solid Color Selector */}
                {bgMode === 'solid' && (
                  <div className="space-y-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300">Choose Solid Color:</span>
                      <input
                        type="color"
                        value={solidColor}
                        onChange={(e) => setSolidColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                      />
                    </div>
                    <div className="flex gap-2">
                      {['#ffffff', '#030712', '#00f5ff', '#a855f7', '#10b981', '#f97316', '#e11d48'].map((c) => (
                        <button
                          key={c}
                          onClick={() => setSolidColor(c)}
                          className={`w-6 h-6 rounded-full border border-slate-600 ${solidColor === c ? 'ring-2 ring-cyan-400' : ''}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Gradient Selector */}
                {bgMode === 'gradient' && (
                  <div className="grid grid-cols-3 gap-2">
                    {GRADIENTS.map((g) => (
                      <button
                        key={g.name}
                        onClick={() => setSelectedGradient(g.value)}
                        className={`h-10 rounded-xl border p-1 text-[10px] text-white font-bold flex items-center justify-center transition-all ${
                          selectedGradient === g.value ? 'ring-2 ring-cyan-400 scale-105' : 'border-slate-800'
                        }`}
                        style={{ background: g.value }}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                )}

                {bgRemovedUrl && (
                  <a
                    href={bgRemovedUrl}
                    download={`bg-removed-${fileName}`}
                    className="w-full btn-neon-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Processed Image (PNG)</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Canvas & Comparison View */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-2xl glass-card flex flex-col items-center justify-between min-h-[460px]">
              <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-xs font-bold text-slate-300">
                  Interactive Canvas (Click to Sample Background)
                </span>
                <span className="text-[11px] text-cyan-400 font-mono">
                  {isProcessingBg ? 'Applying cutout...' : 'Ready'}
                </span>
              </div>

              {/* Interactive Canvas Viewport */}
              <div
                className="w-full max-h-[400px] rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center relative cursor-crosshair p-2"
                style={{
                  backgroundImage:
                    bgMode === 'transparent'
                      ? 'linear-gradient(45deg, #111827 25%, transparent 25%), linear-gradient(-45deg, #111827 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #111827 75%), linear-gradient(-45deg, transparent 75%, #111827 75%)'
                      : undefined,
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                  backgroundColor: '#030712'
                }}
              >
                {bgRemovedUrl ? (
                  <img
                    src={bgRemovedUrl}
                    alt="Processed"
                    className="max-h-[360px] w-auto max-w-full object-contain rounded-lg shadow-2xl"
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    onClick={handleCanvasClick}
                    className="max-h-[360px] w-auto max-w-full object-contain"
                  />
                )}
              </div>

              {/* Sample original thumbnail for reference */}
              <div className="w-full flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-3 mt-3">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Original:</span>
                  <img
                    src={originalUrl || ''}
                    alt="Original Thumb"
                    className="w-8 h-8 rounded object-cover border border-slate-700 cursor-pointer"
                    onClick={() => {
                      // reset back to corner sample
                      if (originalImage) sampleCornerColor(originalImage);
                    }}
                    title="Click to reset sample color"
                  />
                </div>
                <button
                  onClick={() => {
                    if (originalImage) sampleCornerColor(originalImage);
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset to Corner Color
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for changing image */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
    </div>
  );
};
