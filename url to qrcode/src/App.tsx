import { useState, useEffect, useRef, useCallback } from "react";
import QRCode from "qrcode";

// ─── Color palette with shades ───────────────────────────────────────────────

interface ColorShade {
  name: string;
  shades: string[];
}

const COLOR_PALETTE: ColorShade[] = [
  {
    name: "Red",
    shades: [
      "#FFEBEE", "#FFCDD2", "#EF9A9A", "#E57373", "#EF5350",
      "#F44336", "#E53935", "#D32F2F", "#C62828", "#B71C1C",
    ],
  },
  {
    name: "Pink",
    shades: [
      "#FCE4EC", "#F8BBD0", "#F48FB1", "#F06292", "#EC407A",
      "#E91E63", "#D81B60", "#C2185B", "#AD1457", "#880E4F",
    ],
  },
  {
    name: "Purple",
    shades: [
      "#F3E5F5", "#E1BEE7", "#CE93D8", "#BA68C8", "#AB47BC",
      "#9C27B0", "#8E24AA", "#7B1FA2", "#6A1B9A", "#4A148C",
    ],
  },
  {
    name: "Indigo",
    shades: [
      "#E8EAF6", "#C5CAE9", "#9FA8DA", "#7986CB", "#5C6BC0",
      "#3F51B5", "#3949AB", "#303F9F", "#283593", "#1A237E",
    ],
  },
  {
    name: "Blue",
    shades: [
      "#E3F2FD", "#BBDEFB", "#90CAF9", "#64B5F6", "#42A5F5",
      "#2196F3", "#1E88E5", "#1565C0", "#0D47A1", "#0D47A1",
    ],
  },
  {
    name: "Cyan",
    shades: [
      "#E0F7FA", "#B2EBF2", "#80DEEA", "#4DD0E1", "#26C6DA",
      "#00BCD4", "#00ACC1", "#0097A7", "#00838F", "#006064",
    ],
  },
  {
    name: "Teal",
    shades: [
      "#E0F2F1", "#B2DFDB", "#80CBC4", "#4DB6AC", "#26A69A",
      "#009688", "#00897B", "#00796B", "#00695C", "#004D40",
    ],
  },
  {
    name: "Green",
    shades: [
      "#E8F5E9", "#C8E6C9", "#A5D6A7", "#81C784", "#66BB6A",
      "#4CAF50", "#43A047", "#388E3C", "#2E7D32", "#1B5E20",
    ],
  },
  {
    name: "Yellow",
    shades: [
      "#FFFDE7", "#FFF9C4", "#FFF59D", "#FFF176", "#FFEE58",
      "#FFEB3B", "#FDD835", "#FBC02D", "#F9A825", "#F57F17",
    ],
  },
  {
    name: "Orange",
    shades: [
      "#FFF3E0", "#FFE0B2", "#FFCC80", "#FFB74D", "#FFA726",
      "#FF9800", "#FB8C00", "#F57C00", "#EF6C00", "#E65100",
    ],
  },
  {
    name: "Brown",
    shades: [
      "#EFEBE9", "#D7CCC8", "#BCAAA4", "#A1887F", "#8D6E63",
      "#795548", "#6D4C41", "#5D4037", "#4E342E", "#3E2723",
    ],
  },
  {
    name: "Gray",
    shades: [
      "#FAFAFA", "#F5F5F5", "#EEEEEE", "#E0E0E0", "#BDBDBD",
      "#9E9E9E", "#757575", "#616161", "#424242", "#212121",
    ],
  },
];

const QUICK_COLORS = [
  { name: "Black", color: "#000000" },
  { name: "White", color: "#FFFFFF" },
  { name: "Red", color: "#F44336" },
  { name: "Coral", color: "#FF6F61" },
  { name: "Orange", color: "#FF9800" },
  { name: "Amber", color: "#FFC107" },
  { name: "Yellow", color: "#FFEB3B" },
  { name: "Lime", color: "#CDDC39" },
  { name: "Green", color: "#4CAF50" },
  { name: "Teal", color: "#009688" },
  { name: "Cyan", color: "#00BCD4" },
  { name: "Light Blue", color: "#03A9F4" },
  { name: "Blue", color: "#2196F3" },
  { name: "Indigo", color: "#3F51B5" },
  { name: "Purple", color: "#9C27B0" },
  { name: "Pink", color: "#E91E63" },
  { name: "Rose", color: "#E91E63" },
  { name: "Gold", color: "#FFD700" },
  { name: "Magenta", color: "#FF00FF" },
  { name: "Turquoise", color: "#40E0D0" },
];

// ─── Checkerboard pattern for transparency preview ────────────────────────────

function CheckerboardBackground() {
  return (
    <div
      className="absolute inset-0 rounded-2xl"
      style={{
        backgroundImage: `
          linear-gradient(45deg, #e0e0e0 25%, transparent 25%),
          linear-gradient(-45deg, #e0e0e0 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, #e0e0e0 75%),
          linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)
        `,
        backgroundSize: "20px 20px",
        backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
        backgroundColor: "#ffffff",
      }}
    />
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [url, setUrl] = useState("https://");
  const [qrColor, setQrColor] = useState("#000000");
  const [bgTransparent, setBgTransparent] = useState(true);
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [qrSize, setQrSize] = useState(1024);
  const [errorLevel, setErrorLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const downloadCanvasRef = useRef<HTMLCanvasElement>(null);

  // Generate QR code
  const generateQR = useCallback(async () => {
    if (!url || url === "https://") return;

    try {
      const canvas = canvasRef.current;
      if (!canvas) return;

      await QRCode.toCanvas(canvas, url, {
        width: 400,
        margin: 2,
        errorCorrectionLevel: errorLevel,
        color: {
          dark: qrColor,
          light: bgTransparent ? "#00000000" : bgColor + "FF",
        },
      });
    } catch (err) {
      console.error("QR generation error:", err);
    }
  }, [url, qrColor, bgTransparent, bgColor, errorLevel]);

  useEffect(() => {
    generateQR();
  }, [generateQR]);

  // Download QR code
  const handleDownload = useCallback(
    async (format: "png" | "svg") => {
      if (!url || url === "https://") return;

      try {
        if (format === "png") {
          const canvas = document.createElement("canvas");
          canvas.width = qrSize;
          canvas.height = qrSize;

          await QRCode.toCanvas(canvas, url, {
            width: qrSize,
            margin: 2,
            errorCorrectionLevel: errorLevel,
            color: {
              dark: qrColor,
              light: bgTransparent ? "#00000000" : bgColor + "FF",
            },
          });

          const link = document.createElement("a");
          link.download = `qr-code-${qrSize}px.png`;
          link.href = canvas.toDataURL("image/png");
          link.click();
        } else {
          const svgString = await QRCode.toString(url, {
            type: "svg",
            margin: 2,
            errorCorrectionLevel: errorLevel,
            color: {
              dark: qrColor,
              light: bgTransparent ? "#00000000" : bgColor + "FF",
            },
          });
          const blob = new Blob([svgString], { type: "image/svg+xml" });
          const link = document.createElement("a");
          link.download = "qr-code.svg";
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        }
      } catch (err) {
        console.error("Download error:", err);
      }
    },
    [url, qrColor, bgTransparent, bgColor, qrSize, errorLevel]
  );

  const handleCopyToClipboard = useCallback(async () => {
    if (!url || url === "https://") return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = qrSize;
      canvas.height = qrSize;
      await QRCode.toCanvas(canvas, url, {
        width: qrSize,
        margin: 2,
        errorCorrectionLevel: errorLevel,
        color: {
          dark: qrColor,
          light: bgTransparent ? "#00000000" : bgColor + "FF",
        },
      });
      canvas.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }
      });
    } catch (err) {
      console.error("Copy error:", err);
    }
  }, [url, qrColor, bgTransparent, bgColor, qrSize, errorLevel]);

  const isValidUrl = url.length > 8 && url !== "https://";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="pt-8 pb-4 px-4 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <svg
              className="w-7 h-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="3" height="3" />
              <rect x="18" y="18" width="3" height="3" />
              <rect x="14" y="18" width="3" height="3" />
              <rect x="18" y="14" width="3" height="3" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
            QR Code Studio
          </h1>
        </div>
        <p className="text-slate-400 text-lg">
          Generate beautiful QR codes with custom colors & transparent backgrounds
        </p>
      </header>

      <main className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid lg:grid-cols-2 gap-8 mt-6">
          {/* ─── Left Column: Controls ───────────────────────── */}
          <div className="space-y-6">
            {/* URL Input */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
                    <path d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101" />
                  </svg>
                  Enter your URL
                </span>
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-lg transition-all"
              />
            </div>

            {/* QR Code Color */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                QR Code Color
              </h2>

              {/* Current color display */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-xl border-2 border-white/20 shadow-lg"
                  style={{ backgroundColor: qrColor }}
                />
                <div>
                  <div className="text-xs text-slate-400">Current</div>
                  <div className="font-mono text-sm">{qrColor}</div>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <label className="relative cursor-pointer">
                    <input
                      type="color"
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-medium transition-colors">
                      Custom
                    </div>
                  </label>
                </div>
              </div>

              {/* Quick colors */}
              <div className="mb-4">
                <div className="text-xs text-slate-400 mb-2">Quick Colors</div>
                <div className="grid grid-cols-10 gap-1.5">
                  {QUICK_COLORS.map((item) => (
                    <button
                      key={item.color}
                      onClick={() => setQrColor(item.color)}
                      title={item.name}
                      className={`w-full aspect-square rounded-lg border-2 transition-all hover:scale-110 ${
                        qrColor.toUpperCase() === item.color.toUpperCase()
                          ? "border-violet-400 scale-110 shadow-lg shadow-violet-500/30"
                          : "border-white/10 hover:border-white/30"
                      }`}
                      style={{ backgroundColor: item.color }}
                    />
                  ))}
                </div>
              </div>

              {/* Full palette with shades */}
              <div>
                <div className="text-xs text-slate-400 mb-2">Full Color Shades</div>
                <div className="space-y-2">
                  {COLOR_PALETTE.map((palette) => (
                    <div key={palette.name} className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 w-10 text-right shrink-0">
                        {palette.name}
                      </span>
                      <div className="flex gap-0.5 flex-1">
                        {palette.shades.map((shade) => (
                          <button
                            key={shade}
                            onClick={() => setQrColor(shade)}
                            className={`flex-1 h-7 first:rounded-l-lg last:rounded-r-lg transition-all hover:scale-y-110 ${
                              qrColor.toUpperCase() === shade.toUpperCase()
                                ? "ring-2 ring-violet-400 scale-y-110 z-10 relative"
                                : "hover:opacity-80"
                            }`}
                            style={{ backgroundColor: shade }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Background Settings */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M9 3v18" opacity="0.5" />
                </svg>
                Background
              </h2>

              <div className="flex items-center gap-4 mb-4">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bgTransparent}
                    onChange={(e) => setBgTransparent(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600" />
                  <span className="ml-2 text-sm">Transparent</span>
                </label>
              </div>

              {!bgTransparent && (
                <div className="flex items-center gap-3">
                  <label className="text-sm text-slate-400">Background Color:</label>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-white/10"
                  />
                  <span className="font-mono text-sm text-slate-400">{bgColor}</span>
                </div>
              )}

              {bgTransparent && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  PNG format supports transparency. The checkerboard pattern below indicates transparency.
                </div>
              )}
            </div>

            {/* Advanced Settings */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl overflow-hidden">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full p-6 flex items-center justify-between text-sm font-semibold text-slate-300 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  Advanced Settings
                </span>
                <svg
                  className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showAdvanced && (
                <div className="px-6 pb-6 space-y-4">
                  {/* Size */}
                  <div>
                    <label className="text-sm text-slate-400 flex items-center justify-between mb-1">
                      <span>Export Size</span>
                      <span className="font-mono text-violet-300">{qrSize}×{qrSize}px</span>
                    </label>
                    <input
                      type="range"
                      min="128"
                      max="2048"
                      step="128"
                      value={qrSize}
                      onChange={(e) => setQrSize(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-500"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>128px</span>
                      <span>2048px</span>
                    </div>
                  </div>

                  {/* Error Correction */}
                  <div>
                    <label className="text-sm text-slate-400 block mb-2">Error Correction Level</label>
                    <div className="grid grid-cols-4 gap-2">
                      {(["L", "M", "Q", "H"] as const).map((level) => (
                        <button
                          key={level}
                          onClick={() => setErrorLevel(level)}
                          className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            errorLevel === level
                              ? "bg-violet-600 text-white shadow-lg shadow-violet-500/30"
                              : "bg-slate-700/50 text-slate-300 hover:bg-slate-600/50"
                          }`}
                        >
                          {level}
                          <span className="block text-[10px] opacity-60">
                            {level === "L" ? "~7%" : level === "M" ? "~15%" : level === "Q" ? "~25%" : "~30%"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ─── Right Column: Preview & Download ─────────────── */}
          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl lg:sticky lg:top-8">
              <h2 className="text-sm font-semibold text-slate-300 mb-6 text-center">
                Preview
              </h2>

              {/* QR Code Preview */}
              <div className="relative flex items-center justify-center mb-8">
                <div className="relative w-80 h-80 mx-auto">
                  {bgTransparent && <CheckerboardBackground />}
                  <div className="relative flex items-center justify-center w-full h-full">
                    {isValidUrl ? (
                      <canvas
                        ref={canvasRef}
                        className="max-w-full max-h-full"
                        style={{
                          imageRendering: "pixelated",
                          borderRadius: "8px",
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500 gap-3">
                        <svg className="w-16 h-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                          <rect x="3" y="3" width="7" height="7" rx="1" />
                          <rect x="14" y="3" width="7" height="7" rx="1" />
                          <rect x="3" y="14" width="7" height="7" rx="1" />
                          <rect x="14" y="14" width="3" height="3" />
                          <rect x="18" y="18" width="3" height="3" />
                        </svg>
                        <span className="text-sm">Enter a URL to generate QR code</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Color summary */}
              {isValidUrl && (
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md border border-white/20" style={{ backgroundColor: qrColor }} />
                    <span className="text-xs text-slate-400">QR: {qrColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md border border-white/20 overflow-hidden relative">
                      {bgTransparent ? (
                        <div
                          className="absolute inset-0"
                          style={{
                            backgroundImage: `
                              linear-gradient(45deg, #888 25%, transparent 25%),
                              linear-gradient(-45deg, #888 25%, transparent 25%),
                              linear-gradient(45deg, transparent 75%, #888 75%),
                              linear-gradient(-45deg, transparent 75%, #888 75%)
                            `,
                            backgroundSize: "6px 6px",
                            backgroundPosition: "0 0, 0 3px, 3px -3px, -3px 0px",
                            backgroundColor: "#ccc",
                          }}
                        />
                      ) : (
                        <div className="w-full h-full" style={{ backgroundColor: bgColor }} />
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      BG: {bgTransparent ? "Transparent" : bgColor}
                    </span>
                  </div>
                </div>
              )}

              {/* Download Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => handleDownload("png")}
                  disabled={!isValidUrl}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-lg transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                    Download PNG ({qrSize}×{qrSize})
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleDownload("svg")}
                    disabled={!isValidUrl}
                    className="py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm transition-all border border-white/10"
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                      </svg>
                      SVG
                    </span>
                  </button>

                  <button
                    onClick={handleCopyToClipboard}
                    disabled={!isValidUrl}
                    className="py-2.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm transition-all border border-white/10"
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      {copied ? (
                        <>
                          <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-green-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" />
                            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                          </svg>
                          Copy
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Tips
              </h3>
              <ul className="text-xs text-slate-400 space-y-1.5">
                <li className="flex items-start gap-2">
                  <span className="text-violet-400 mt-0.5">•</span>
                  Use <strong className="text-slate-300">high contrast</strong> colors between QR code and background for best scanning results.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-violet-400 mt-0.5">•</span>
                  Transparent backgrounds work great for overlaying QR codes on images and videos.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-violet-400 mt-0.5">•</span>
                  Higher <strong className="text-slate-300">error correction</strong> (Q/H) allows the QR code to work even when partially covered.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-violet-400 mt-0.5">•</span>
                  <strong className="text-slate-300">SVG format</strong> is resolution-independent and ideal for printing.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Hidden canvas for download */}
      <canvas ref={downloadCanvasRef} className="hidden" />

      {/* Footer */}
      <footer className="text-center py-6 text-slate-500 text-sm border-t border-white/5">
        QR Code Studio — Generate beautiful, transparent QR codes with custom colors
      </footer>
    </div>
  );
}
