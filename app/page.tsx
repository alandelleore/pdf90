"use client";

import { useState, useRef, useMemo } from "react";

type ImagePosition = "left" | "center" | "right" | "top" | "bottom";
type ImageSize = "small" | "medium" | "large" | "custom";

interface ImageItem {
  id: string;
  data: string;
  name: string;
  position: ImagePosition;
  size: ImageSize;
  customWidth?: number;
  customHeight?: number;
}

function getSizeDimensions(size: ImageSize, customWidth?: number, customHeight?: number) {
  switch (size) {
    case "small":
      return { width: 200, height: 150 };
    case "medium":
      return { width: 300, height: 225 };
    case "large":
      return { width: 450, height: 338 };
    case "custom":
      return { width: customWidth || 300, height: customHeight || 225 };
  }
}

function PreviewPage({ text, images }: { text: string; images: ImageItem[] }) {
  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;
  const SCALE = 0.4;
  const scaledWidth = A4_WIDTH * SCALE;
  const scaledHeight = A4_HEIGHT * SCALE;
  const scaledMargin = 20;

  const topImages = images.filter((img) => img.position === "top");
  const bottomImages = images.filter((img) => img.position === "bottom");
  const inlineImages = images.filter(
    (img) => !["top", "bottom"].includes(img.position)
  );

  const textLines = useMemo(() => {
    if (!text.trim()) return [];
    const lines: string[] = [];
    const words = text.split(" ");
    let currentLine = "";
    const maxCharsPerLine = 45;

    for (const word of words) {
      const testLine = currentLine + (currentLine ? " " : "") + word;
      if (testLine.length > maxCharsPerLine && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }, [text]);

  return (
    <div
      className="preview-page"
      style={{
        width: scaledWidth,
        height: scaledHeight,
        backgroundColor: "#ffffff",
        border: "1px solid #808080",
        boxShadow: "2px 2px 0 #404040",
        padding: scaledMargin,
        fontSize: 8 * SCALE * 2,
        fontFamily: "Times New Roman, serif",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {topImages.map((img) => {
        const dims = getSizeDimensions(img.size, img.customWidth, img.customHeight);
        const scaledDims = {
          width: dims.width * SCALE,
          height: dims.height * SCALE,
        };
        const xPos =
          img.position === "left"
            ? scaledMargin
            : img.position === "right"
            ? scaledWidth - scaledMargin - scaledDims.width
            : (scaledWidth - scaledDims.width) / 2;

        return (
          <img
            key={img.id}
            src={img.data}
            alt={img.name}
            style={{
              position: "absolute",
              top: scaledMargin,
              left: xPos,
              width: scaledDims.width,
              height: scaledDims.height,
              objectFit: "contain",
              border: "1px dashed #ccc",
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          top: topImages.length > 0 ? scaledMargin + 80 * SCALE : scaledMargin,
          left: scaledMargin,
          right: scaledMargin,
          bottom: bottomImages.length > 0 ? scaledMargin + 60 * SCALE : scaledMargin,
          overflow: "hidden",
        }}
      >
        {inlineImages.length === 0 && textLines.length === 0 ? (
          <span style={{ color: "#ccc", fontStyle: "italic" }}>
            Vista previa del documento
          </span>
        ) : (
          <>
            {inlineImages.map((img) => {
              const dims = getSizeDimensions(img.size, img.customWidth, img.customHeight);
              const scaledDims = {
                width: dims.width * SCALE,
                height: dims.height * SCALE,
              };
              const xPos =
                img.position === "left"
                  ? scaledMargin
                  : img.position === "right"
                  ? scaledWidth - 2 * scaledMargin - scaledDims.width
                  : (scaledWidth - 2 * scaledMargin - scaledDims.width) / 2;

              return (
                <img
                  key={img.id}
                  src={img.data}
                  alt={img.name}
                  style={{
                    float: img.position === "left" ? "left" : img.position === "right" ? "right" : "none",
                    margin: img.position !== "center" ? "0 8px 4px 0" : "0 auto 8px auto",
                    display: "block",
                    clear: img.position === "center" ? "both" : "none",
                    width: scaledDims.width,
                    height: scaledDims.height,
                    objectFit: "contain",
                    border: "1px dashed #ccc",
                  }}
                />
              );
            })}
            {textLines.map((line, i) => (
              <p
                key={i}
                style={{
                  margin: 0,
                  lineHeight: 1.4,
                  textAlign: "left",
                  wordBreak: "break-word",
                }}
              >
                {line}
              </p>
            ))}
          </>
        )}
      </div>

      {bottomImages.map((img) => {
        const dims = getSizeDimensions(img.size, img.customWidth, img.customHeight);
        const scaledDims = {
          width: dims.width * SCALE,
          height: dims.height * SCALE,
        };
        const xPos =
          img.position === "left"
            ? scaledMargin
            : img.position === "right"
            ? scaledWidth - scaledMargin - scaledDims.width
            : (scaledWidth - scaledDims.width) / 2;

        return (
          <img
            key={img.id}
            src={img.data}
            alt={img.name}
            style={{
              position: "absolute",
              bottom: scaledMargin,
              left: xPos,
              width: scaledDims.width,
              height: scaledDims.height,
              objectFit: "contain",
              border: "1px dashed #ccc",
            }}
          />
        );
      })}
    </div>
  );
}

export default function Home() {
  const [text, setText] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const newImage: ImageItem = {
            id: Math.random().toString(36).substring(7),
            data: ev.target?.result as string,
            name: file.name,
            position: "center",
            size: "medium",
          };
          setImages((prev) => [...prev, newImage]);
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateImage = (id: string, updates: Partial<ImageItem>) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, ...updates } : img))
    );
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleGenerate = async () => {
    if (!text.trim() && images.length === 0) {
      return;
    }

    setLoading(true);
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 90));
    }, 100);

    try {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          images: images.map((img) => ({
            data: img.data,
            position: img.position,
            size: img.size,
            customWidth: img.customWidth,
            customHeight: img.customHeight,
          })),
        }),
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) throw new Error("Error al generar PDF");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "documento.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="main-title">PDF Generator 90s</h1>

      <div className="main-container">
        <div className="window editor-panel">
          <div className="title-bar">
            <span className="title-bar-text">Editor</span>
          </div>

          <div className="window-body">
            <fieldset className="fieldset">
              <legend>Texto</legend>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe tu texto aquí..."
                rows={4}
              />
            </fieldset>

            <fieldset className="fieldset">
              <legend>Imágenes</legend>

              <div className="file-input-wrapper">
                <button onClick={() => fileInputRef.current?.click()}>
                  Agregar imágenes...
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
              </div>

              {images.length > 0 && (
                <div className="images-list">
                  {images.map((img, index) => {
                    const dims = getSizeDimensions(img.size, img.customWidth, img.customHeight);
                    return (
                      <div key={img.id} className="image-item">
                        <div className="image-item-header">
                          <span>Imagen {index + 1}: {img.name}</span>
                          <button
                            className="remove-btn"
                            onClick={() => removeImage(img.id)}
                          >
                            ×
                          </button>
                        </div>

                        <div className="image-controls">
                          <div className="control-row">
                            <label>Tamaño:</label>
                            <select
                              value={img.size}
                              onChange={(e) =>
                                updateImage(img.id, { size: e.target.value as ImageSize })
                              }
                            >
                              <option value="small">Pequeño</option>
                              <option value="medium">Mediano</option>
                              <option value="large">Grande</option>
                              <option value="custom">Personalizado</option>
                            </select>
                          </div>

                          {img.size === "custom" && (
                            <div className="control-row custom-size">
                              <label>Ancho:</label>
                              <input
                                type="number"
                                value={img.customWidth || 300}
                                onChange={(e) =>
                                  updateImage(img.id, {
                                    customWidth: parseInt(e.target.value) || 300,
                                  })
                                }
                                min={50}
                                max={800}
                              />
                              <label>Alto:</label>
                              <input
                                type="number"
                                value={img.customHeight || 225}
                                onChange={(e) =>
                                  updateImage(img.id, {
                                    customHeight: parseInt(e.target.value) || 225,
                                  })
                                }
                                min={50}
                                max={600}
                              />
                            </div>
                          )}

                          <div className="control-row">
                            <label>Posición:</label>
                            <div className="position-grid">
                              <button
                                className={img.position === "top" ? "active" : ""}
                                onClick={() => updateImage(img.id, { position: "top" })}
                                title="Arriba"
                              >
                                ↑
                              </button>
                              <button
                                className={img.position === "left" ? "active" : ""}
                                onClick={() => updateImage(img.id, { position: "left" })}
                                title="Izquierda"
                              >
                                ←
                              </button>
                              <button
                                className={img.position === "center" ? "active" : ""}
                                onClick={() => updateImage(img.id, { position: "center" })}
                                title="Centro"
                              >
                                ●
                              </button>
                              <button
                                className={img.position === "right" ? "active" : ""}
                                onClick={() => updateImage(img.id, { position: "right" })}
                                title="Derecha"
                              >
                                →
                              </button>
                              <button
                                className={img.position === "bottom" ? "active" : ""}
                                onClick={() => updateImage(img.id, { position: "bottom" })}
                                title="Abajo"
                              >
                                ↓
                              </button>
                            </div>
                          </div>

                          <div className="size-display">
                            {dims.width} x {dims.height} px
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </fieldset>
          </div>
        </div>

        <div className="window preview-panel">
          <div className="title-bar">
            <span className="title-bar-text">Vista Previa</span>
          </div>

          <div className="window-body preview-body">
            <PreviewPage text={text} images={images} />
          </div>
        </div>
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="loading-window">
            <div className="title-bar">
              <span className="title-bar-text">Generando PDF...</span>
            </div>
            <div className="window-body">
              <div className="progress-container">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="progress-text">{progress}%</span>
              </div>
              <p className="loading-message">Por favor espere...</p>
            </div>
          </div>
        </div>
      )}

      <div className="button-row main-button-row">
        <button
          onClick={handleGenerate}
          disabled={loading || (!text.trim() && images.length === 0)}
        >
          Generar PDF
        </button>
      </div>
    </>
  );
}
