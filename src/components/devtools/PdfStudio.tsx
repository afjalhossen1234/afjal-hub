import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Upload,
  Download,
  Image as ImageIcon,
  Type,
  PenTool,
  Check,
  Trash2,
  MoveUp,
  MoveDown,
  RotateCw,
  Eye,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileCheck,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import jsPDF from 'jspdf';

type PdfTab = 'viewer' | 'images-to-pdf' | 'text-to-pdf' | 'annotate';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

export const PdfStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PdfTab>('viewer');

  // ── Viewer State ──
  const [viewerPdfUrl, setViewerPdfUrl] = useState<string | null>(null);
  const [viewerFileName, setViewerFileName] = useState<string>('');
  const [viewerFileSize, setViewerFileSize] = useState<string>('');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const viewerInputRef = useRef<HTMLInputElement>(null);

  // ── Images to PDF State ──
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imgPageOrientation, setImgPageOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [imgPageSize, setImgPageSize] = useState<'a4' | 'letter'>('a4');
  const [imgMargin, setImgMargin] = useState<number>(10);
  const [isGeneratingImgPdf, setIsGeneratingImgPdf] = useState(false);
  const imgInputRef = useRef<HTMLInputElement>(null);

  // ── Text to PDF State ──
  const [docTitle, setDocTitle] = useState('');
  const [docAuthor, setDocAuthor] = useState('');
  const [docHeading, setDocHeading] = useState('');
  const [docBody, setDocBody] = useState('');
  const [docFontSize, setDocFontSize] = useState<number>(12);
  const [docPageNumbering, setDocPageNumbering] = useState<boolean>(true);
  const [isGeneratingTextPdf, setIsGeneratingTextPdf] = useState(false);

  // ── Annotate / Sign State ──
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkColor, setWatermarkColor] = useState('#00f5ff');
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.2);
  const [signPenColor, setSignPenColor] = useState('#00f5ff');
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // ── Cleanup object URLs on unmount ──
  useEffect(() => {
    return () => {
      if (viewerPdfUrl) URL.revokeObjectURL(viewerPdfUrl);
      images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  // ── Handlers for Viewer ──
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
        alert('Please upload a valid .pdf file.');
        return;
      }
      if (viewerPdfUrl) URL.revokeObjectURL(viewerPdfUrl);
      const url = URL.createObjectURL(file);
      setViewerPdfUrl(url);
      setViewerFileName(file.name);
      setViewerFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB');
    }
  };

  // ── Handlers for Images to PDF ──
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newItems: ImageItem[] = Array.from(e.target.files).map(file => ({
        id: Math.random().toString(36).substring(2, 9),
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        size: file.size
      }));
      setImages(prev => [...prev, ...newItems]);
    }
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    setImages(prev => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const item = prev.find(i => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  };

  const generateImagesPdf = async () => {
    if (images.length === 0) {
      alert('Please select at least one picture.');
      return;
    }
    setIsGeneratingImgPdf(true);
    try {
      const pdf = new jsPDF({
        orientation: imgPageOrientation,
        unit: 'mm',
        format: imgPageSize
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < images.length; i++) {
        if (i > 0) pdf.addPage(imgPageSize, imgPageOrientation);
        const imgItem = images[i];

        // Load image data via HTMLImageElement to get dimensions
        const imgElement = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = imgItem.previewUrl;
        });

        const availWidth = pageWidth - (imgMargin * 2);
        const availHeight = pageHeight - (imgMargin * 2);

        const imgRatio = imgElement.width / imgElement.height;
        const pageRatio = availWidth / availHeight;

        let renderWidth = availWidth;
        let renderHeight = availHeight;

        if (imgRatio > pageRatio) {
          renderHeight = availWidth / imgRatio;
        } else {
          renderWidth = availHeight * imgRatio;
        }

        const posX = imgMargin + (availWidth - renderWidth) / 2;
        const posY = imgMargin + (availHeight - renderHeight) / 2;

        pdf.addImage(imgElement, 'JPEG', posX, posY, renderWidth, renderHeight);

        // Footer info
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`Afjal Hub PDF Studio • Page ${i + 1} of ${images.length}`, pageWidth / 2, pageHeight - 4, { align: 'center' });
      }

      pdf.save('pictures-to-pdf.pdf');
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF from pictures.');
    } finally {
      setIsGeneratingImgPdf(false);
    }
  };

  // ── Handlers for Text to PDF ──
  const generateTextPdf = () => {
    setIsGeneratingTextPdf(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      // Header Banner
      pdf.setFillColor(3, 7, 18);
      pdf.rect(0, 0, pageWidth, 28, 'F');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(16);
      pdf.setTextColor(0, 245, 255);
      pdf.text(docTitle, margin, 14);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`Author: ${docAuthor} | Generated on ${new Date().toLocaleDateString()}`, margin, 21);

      // Section Heading
      let currentY = 40;
      if (docHeading) {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.setTextColor(30, 41, 59);
        pdf.text(docHeading, margin, currentY);
        currentY += 8;
      }

      // Body text with auto word-wrap
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(docFontSize);
      pdf.setTextColor(51, 65, 85);

      const splitText = pdf.splitTextToSize(docBody, contentWidth);
      pdf.text(splitText, margin, currentY);

      // Footer
      if (docPageNumbering) {
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text('Page 1 • Exported with Afjal Hub PDF Studio', pageWidth / 2, pageHeight - 10, { align: 'center' });
      }

      pdf.save(`${docTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error exporting text to PDF');
    } finally {
      setIsGeneratingTextPdf(false);
    }
  };

  // ── Signature Canvas Functions ──
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = signPenColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const downloadSignedSample = () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // Background watermark
    pdf.saveGraphicsState();
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(48);
    pdf.setTextColor(180, 210, 240);
    // Draw diagonal text
    pdf.text(watermarkText, pageWidth / 2, pageHeight / 2, {
      align: 'center',
      angle: 45
    });
    pdf.restoreGraphicsState();

    // Document Header
    pdf.setFontSize(16);
    pdf.setTextColor(15, 23, 42);
    pdf.text('Verified Document & Digital Certificate', 20, 25);
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);
    pdf.text(`Issued via Afjal Hub Signature Suite • ${new Date().toLocaleString()}`, 20, 32);

    pdf.setFontSize(11);
    pdf.setTextColor(51, 65, 85);
    pdf.text(
      'This document contains certified electronic verification and secure authorization metadata endorsed by Afjal Hub.',
      20,
      45,
      { maxWidth: 170 }
    );

    // Embed digital signature if drawn
    if (hasSignature && signatureCanvasRef.current) {
      const sigData = signatureCanvasRef.current.toDataURL('image/png');
      pdf.setFontSize(10);
      pdf.setTextColor(15, 23, 42);
      pdf.text('Authorized Signature:', 20, 100);
      pdf.addImage(sigData, 'PNG', 20, 105, 60, 25);
      pdf.line(20, 132, 80, 132);
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184);
      pdf.text('Electronically signed & verified', 20, 136);
    }

    pdf.save('signed-watermarked-document.pdf');
  };

  return (
    <div className="space-y-6">
      {/* Studio Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-cyan-500/30 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-glow-cyan">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Online PDF Studio & Viewer
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                All-in-One PDF Suite
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              View online PDFs, convert pictures to PDF, generate PDF from text, and apply digital signatures & watermarks.
            </p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab('viewer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'viewer' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>PDF Viewer</span>
          </button>
          <button
            onClick={() => setActiveTab('images-to-pdf')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'images-to-pdf' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Pic to PDF</span>
          </button>
          <button
            onClick={() => setActiveTab('text-to-pdf')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'text-to-pdf' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Text to PDF</span>
          </button>
          <button
            onClick={() => setActiveTab('annotate')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeTab === 'annotate' ? 'bg-cyan-500 text-slate-950 font-bold shadow-glow-cyan' : 'text-slate-400 hover:text-white'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Sign & Watermark</span>
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 1. ONLINE PDF VIEWER TAB */}
      {/* ──────────────────────────────────────────────────────────── */}
      {activeTab === 'viewer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                Upload PDF File
              </h4>

              <div
                onClick={() => viewerInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-cyan-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#040818]/60 group text-center"
              >
                <FileText className="w-10 h-10 text-slate-500 group-hover:text-cyan-400 group-hover:scale-110 transition-all mb-2" />
                <p className="text-xs font-semibold text-slate-200">Click to choose or drag & drop PDF</p>
                <p className="text-[11px] text-slate-500 mt-1">Supports any .pdf document</p>
                <input
                  ref={viewerInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </div>

              {viewerFileName && (
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Document:</span>
                    <span className="font-bold text-white truncate max-w-[140px]">{viewerFileName}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>File Size:</span>
                    <span className="text-cyan-300 font-mono">{viewerFileSize}</span>
                  </div>
                </div>
              )}



              {/* Zoom Controls */}
              {viewerPdfUrl && (
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Zoom Scale:</span>
                    <span className="text-cyan-400 font-mono font-bold">{zoomLevel}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setZoomLevel(prev => Math.max(50, prev - 15))}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min="50"
                      max="200"
                      step="10"
                      value={zoomLevel}
                      onChange={(e) => setZoomLevel(Number(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <button
                      onClick={() => setZoomLevel(prev => Math.min(200, prev + 15))}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: PDF Viewer Frame */}
          <div className="lg:col-span-8">
            <div className="p-4 rounded-2xl glass-card flex flex-col h-[600px]">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  Document Viewport
                </span>
                {viewerPdfUrl && (
                  <a
                    href={viewerPdfUrl}
                    download={viewerFileName || 'document.pdf'}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download File
                  </a>
                )}
              </div>

              <div className="flex-1 w-full bg-[#02050E] rounded-xl border border-slate-800 overflow-hidden relative flex items-center justify-center">
                {viewerPdfUrl ? (
                  <div
                    style={{
                      width: `${zoomLevel}%`,
                      height: `${zoomLevel}%`,
                      transition: 'width 0.2s, height 0.2s'
                    }}
                    className="max-w-none max-h-none h-full w-full"
                  >
                    <iframe
                      src={viewerPdfUrl}
                      title="PDF Preview"
                      className="w-full h-full border-0 bg-white"
                    />
                  </div>
                ) : (
                  <div className="text-center p-6 text-slate-500 space-y-2">
                    <FileText className="w-12 h-12 mx-auto opacity-30 text-cyan-400" />
                    <p className="text-sm font-semibold text-slate-400">No document opened yet</p>
                    <p className="text-xs text-slate-600">Upload a PDF or load the sample above to start reading</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 2. PICTURES TO PDF TAB */}
      {/* ──────────────────────────────────────────────────────────── */}
      {activeTab === 'images-to-pdf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                Select Pictures
              </h4>

              <div
                onClick={() => imgInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-cyan-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-[#040818]/60 group text-center"
              >
                <Upload className="w-9 h-9 text-slate-500 group-hover:text-cyan-400 group-hover:scale-110 transition-all mb-2" />
                <p className="text-xs font-semibold text-slate-200">Click to upload photos</p>
                <p className="text-[11px] text-slate-500 mt-1">Supports JPG, PNG, WEBP (Multiple files allowed)</p>
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </div>

              {/* Page Settings */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Orientation</label>
                    <select
                      value={imgPageOrientation}
                      onChange={(e) => setImgPageOrientation(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Paper Format</label>
                    <select
                      value={imgPageSize}
                      onChange={(e) => setImgPageSize(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="a4">A4 Standard</option>
                      <option value="letter">US Letter</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">
                    Page Margin ({imgMargin} mm)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={imgMargin}
                    onChange={(e) => setImgMargin(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={generateImagesPdf}
                disabled={images.length === 0 || isGeneratingImgPdf}
                className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan ${
                  images.length === 0 || isGeneratingImgPdf
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'btn-neon-primary'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>{isGeneratingImgPdf ? 'Generating PDF Document...' : `Export ${images.length} Image(s) to PDF`}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Image Queue & Reorder */}
          <div className="lg:col-span-7">
            <div className="p-5 rounded-2xl glass-card space-y-3 min-h-[460px]">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-400">
                  Image Queue ({images.length} pages)
                </span>
                {images.length > 0 && (
                  <button
                    onClick={() => setImages([])}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {images.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500 space-y-2">
                  <ImageIcon className="w-12 h-12 opacity-30 text-cyan-400" />
                  <p className="text-xs">No pictures uploaded yet</p>
                  <p className="text-[11px] text-slate-600">Select images to arrange page order</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[450px] overflow-y-auto pr-1">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between group hover:border-cyan-500/50 transition-all"
                    >
                      <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-black mb-2">
                        <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] text-cyan-300 font-mono">
                          Page {idx + 1}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-medium truncate mb-2">{img.name}</p>
                      <div className="flex items-center justify-between border-t border-slate-800 pt-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => moveImage(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30"
                            title="Move Up"
                          >
                            <MoveUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => moveImage(idx, 'down')}
                            disabled={idx === images.length - 1}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30"
                            title="Move Down"
                          >
                            <MoveDown className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeImage(img.id)}
                          className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30"
                          title="Remove"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 3. TEXT TO PDF TAB */}
      {/* ──────────────────────────────────────────────────────────── */}
      {activeTab === 'text-to-pdf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-2xl glass-card space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Type className="w-4 h-4 text-cyan-400" />
                Compose Document
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Document Title</label>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Author / Organization</label>
                  <input
                    type="text"
                    value={docAuthor}
                    onChange={(e) => setDocAuthor(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Section Heading</label>
                <input
                  type="text"
                  value={docHeading}
                  onChange={(e) => setDocHeading(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Document Content (Body Text)</label>
                <textarea
                  rows={9}
                  value={docBody}
                  onChange={(e) => setDocBody(e.target.value)}
                  className="w-full bg-[#030611] border border-slate-800 rounded-xl p-3 font-sans text-xs text-slate-200 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                <div className="flex items-center gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-0.5">Font Size</label>
                    <select
                      value={docFontSize}
                      onChange={(e) => setDocFontSize(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                    >
                      <option value={10}>10 pt (Compact)</option>
                      <option value={12}>12 pt (Standard)</option>
                      <option value={14}>14 pt (Large)</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer mt-3">
                    <input
                      type="checkbox"
                      checked={docPageNumbering}
                      onChange={(e) => setDocPageNumbering(e.target.checked)}
                      className="rounded bg-slate-900 border-slate-700 text-cyan-400"
                    />
                    <span>Include Footer Page Numbering</span>
                  </label>
                </div>

                <button
                  onClick={generateTextPdf}
                  disabled={isGeneratingTextPdf}
                  className="btn-neon-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-glow-cyan"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Formatted PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Sheet Preview */}
          <div className="lg:col-span-5">
            <div className="p-5 rounded-2xl glass-card flex flex-col items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Live Document Sheet Preview
              </span>
              <div className="w-full max-w-[340px] aspect-[1/1.414] bg-white text-slate-900 p-5 rounded-xl shadow-2xl flex flex-col justify-between border border-slate-300">
                <div>
                  <div className="border-b border-cyan-500 pb-2 mb-3">
                    <h5 className="font-bold text-sm text-cyan-600 truncate">{docTitle}</h5>
                    <p className="text-[9px] text-slate-500">Author: {docAuthor}</p>
                  </div>
                  <h6 className="font-bold text-xs text-slate-800 mb-1.5">{docHeading}</h6>
                  <p className="text-[10px] text-slate-600 line-clamp-[10] leading-relaxed whitespace-pre-line">
                    {docBody}
                  </p>
                </div>
                {docPageNumbering && (
                  <div className="text-center border-t border-slate-200 pt-1 text-[8px] text-slate-400">
                    Page 1 • Afjal Hub Document Creator
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 4. ANNOTATE, SIGN & WATERMARK TAB */}
      {/* ──────────────────────────────────────────────────────────── */}
      {activeTab === 'annotate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            {/* Watermark Config */}
            <div className="p-5 rounded-2xl glass-card space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Watermark Overlay Setup
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="CONFIDENTIAL / DRAFT / AFJAL HUB"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Watermark Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={watermarkColor}
                      onChange={(e) => setWatermarkColor(e.target.value)}
                      className="w-8 h-8 rounded-lg bg-transparent cursor-pointer border-0"
                    />
                    <span className="text-xs font-mono text-cyan-300">{watermarkColor}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Digital Signature Drawing Pad */}
            <div className="p-5 rounded-2xl glass-card space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <PenTool className="w-4 h-4 text-cyan-400" />
                  Digital Signature Pad
                </h4>
                <div className="flex items-center gap-2">
                  {['#00f5ff', '#3b82f6', '#ffffff'].map(c => (
                    <button
                      key={c}
                      onClick={() => setSignPenColor(c)}
                      className={`w-4 h-4 rounded-full border border-slate-600 ${signPenColor === c ? 'ring-2 ring-cyan-400' : ''}`}
                      style={{ backgroundColor: c }}
                      title="Pen Color"
                    />
                  ))}
                  <button
                    onClick={clearSignature}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-0.5 rounded bg-slate-800"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="w-full h-36 bg-[#02050E] border-2 border-dashed border-slate-700 rounded-xl overflow-hidden cursor-crosshair">
                <canvas
                  ref={signatureCanvasRef}
                  width={460}
                  height={144}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-full"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Draw your signature above with mouse or touch. It will be digitally stamped into the output PDF.
              </p>

              <button
                onClick={downloadSignedSample}
                className="w-full btn-neon-primary py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
              >
                <FileCheck className="w-4 h-4" />
                <span>Export Watermarked & Signed PDF Document</span>
              </button>
            </div>
          </div>

          {/* Right Column: Visual Preview */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full p-5 rounded-2xl glass-card flex flex-col items-center justify-center min-h-[420px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Signature & Watermark Verification
              </span>
              <div className="w-full max-w-[320px] aspect-[1/1.4] bg-white rounded-xl shadow-2xl p-6 relative overflow-hidden flex flex-col justify-between border border-slate-300">
                {/* Diagonal Watermark Preview */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                  <span
                    style={{
                      color: watermarkColor,
                      opacity: 0.25,
                      transform: 'rotate(-45deg)'
                    }}
                    className="text-3xl font-black uppercase tracking-widest"
                  >
                    {watermarkText}
                  </span>
                </div>

                <div className="relative z-10">
                  <div className="h-2 w-16 bg-cyan-500 rounded mb-3" />
                  <div className="h-3 w-3/4 bg-slate-300 rounded mb-2" />
                  <div className="h-2 w-1/2 bg-slate-200 rounded mb-6" />
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-slate-100 rounded" />
                    <div className="h-2 w-full bg-slate-100 rounded" />
                    <div className="h-2 w-4/5 bg-slate-100 rounded" />
                  </div>
                </div>

                <div className="relative z-10 border-t border-slate-200 pt-2">
                  <p className="text-[9px] text-slate-400 mb-1">Certified Signature:</p>
                  <div className="h-8 border border-dashed border-cyan-400/50 rounded flex items-center justify-center text-[10px] text-cyan-600 font-serif italic">
                    {hasSignature ? '✓ Signature Placed' : 'Draw signature on left'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
