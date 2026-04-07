import { NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

type ImagePosition = "left" | "center" | "right" | "top" | "bottom";
type ImageSize = "small" | "medium" | "large" | "custom";

interface ImageData {
  data: string;
  position: ImagePosition;
  size: ImageSize;
  customWidth?: number;
  customHeight?: number;
}

function getImageDimensions(
  size: ImageSize,
  originalWidth: number,
  originalHeight: number,
  customWidth?: number,
  customHeight?: number
): { width: number; height: number } {
  const maxWidth = 500;
  const maxHeight = 500;

  let targetWidth: number;
  let targetHeight: number;

  switch (size) {
    case "small":
      targetWidth = 200;
      targetHeight = 150;
      break;
    case "medium":
      targetWidth = 300;
      targetHeight = 225;
      break;
    case "large":
      targetWidth = 450;
      targetHeight = 338;
      break;
    case "custom":
      targetWidth = customWidth || 300;
      targetHeight = customHeight || 225;
      break;
    default:
      targetWidth = 300;
      targetHeight = 225;
  }

  if (targetWidth > maxWidth) {
    const ratio = maxWidth / targetWidth;
    targetWidth = maxWidth;
    targetHeight = targetHeight * ratio;
  }

  if (targetHeight > maxHeight) {
    const ratio = maxHeight / targetHeight;
    targetHeight = maxHeight;
    targetWidth = targetWidth * ratio;
  }

  return { width: targetWidth, height: targetHeight };
}

function getXPosition(
  position: ImagePosition,
  imgWidth: number,
  pageWidth: number,
  margin: number
): number {
  switch (position) {
    case "left":
      return margin;
    case "right":
      return pageWidth - margin - imgWidth;
    case "center":
    case "top":
    case "bottom":
    default:
      return (pageWidth - imgWidth) / 2;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, images } = body as { text: string; images: ImageData[] };

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595.28, 841.89]);
    const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);

    const { width: pageWidth, height: pageHeight } = page.getSize();
    const margin = 50;
    let yPos = pageHeight - margin;

    const topImages: ImageData[] = [];
    const bottomImages: ImageData[] = [];
    const inlineImages: ImageData[] = [];

    if (images && images.length > 0) {
      for (const img of images) {
        if (img.position === "top") {
          topImages.push(img);
        } else if (img.position === "bottom") {
          bottomImages.push(img);
        } else {
          inlineImages.push(img);
        }
      }

      for (const img of topImages) {
        const matches = img.data.match(/^data:([^;]+);base64,/);
        const base64Data = matches && matches[0] ? img.data.split(",")[1] : img.data;
        const imageBytes = Buffer.from(base64Data, "base64");

        let image;
        const isPng = img.data.includes("image/png");
        
        try {
          image = isPng
            ? await pdfDoc.embedPng(imageBytes)
            : await pdfDoc.embedJpg(imageBytes);
        } catch {
          continue;
        }

        const originalDims = image.scale(1);
        const dims = getImageDimensions(
          img.size,
          originalDims.width,
          originalDims.height,
          img.customWidth,
          img.customHeight
        );
        const xPos = getXPosition(img.position, dims.width, pageWidth, margin);

        page.drawImage(image, {
          x: xPos,
          y: yPos - dims.height,
          width: dims.width,
          height: dims.height,
        });

        yPos -= dims.height + 20;
      }
    }

    if (text && text.trim()) {
      const fontSize = 12;
      const lineHeight = fontSize * 1.4;
      const maxWidth = pageWidth - 2 * margin;
      const words = text.split(" ");
      let line = "";
      let currentY = yPos || pageHeight - margin;

      for (const word of words) {
        const testLine = line + (line ? " " : "") + word;
        const testWidth = timesRoman.widthOfTextAtSize(testLine, fontSize);

        if (testWidth > maxWidth && line) {
          page.drawText(line, {
            x: margin,
            y: currentY,
            size: fontSize,
            font: timesRoman,
            color: rgb(0, 0, 0),
          });

          currentY -= lineHeight;

          if (currentY < margin + 200) {
            page = pdfDoc.addPage([595.28, 841.89]);
            currentY = page.getSize().height - margin;
          }

          line = word;
        } else {
          line = testLine;
        }
      }

      if (line) {
        page.drawText(line, {
          x: margin,
          y: currentY,
          size: fontSize,
          font: timesRoman,
          color: rgb(0, 0, 0),
        });
      }

      yPos = currentY - lineHeight;
    } else {
      yPos = (yPos || pageHeight - margin) - 100;
    }

    if (inlineImages.length > 0) {
      for (const img of inlineImages) {
        if (yPos < margin + 100) {
          page = pdfDoc.addPage([595.28, 841.89]);
          yPos = page.getSize().height - margin;
        }

        const matches = img.data.match(/^data:([^;]+);base64,/);
        const base64Data = matches && matches[0] ? img.data.split(",")[1] : img.data;
        const imageBytes = Buffer.from(base64Data, "base64");

        let image;
        const isPng = img.data.includes("image/png");
        
        try {
          image = isPng
            ? await pdfDoc.embedPng(imageBytes)
            : await pdfDoc.embedJpg(imageBytes);
        } catch {
          continue;
        }

        const originalDims = image.scale(1);
        const dims = getImageDimensions(
          img.size,
          originalDims.width,
          originalDims.height,
          img.customWidth,
          img.customHeight
        );
        const xPos = getXPosition(img.position, dims.width, pageWidth, margin);

        page.drawImage(image, {
          x: xPos,
          y: yPos - dims.height,
          width: dims.width,
          height: dims.height,
        });

        yPos -= dims.height + 30;
      }
    }

    if (images && images.length > 0) {
      for (const img of bottomImages) {
        const matches = img.data.match(/^data:([^;]+);base64,/);
        const base64Data = matches && matches[0] ? img.data.split(",")[1] : img.data;
        const imageBytes = Buffer.from(base64Data, "base64");

        let image;
        const isPng = img.data.includes("image/png");
        
        try {
          image = isPng
            ? await pdfDoc.embedPng(imageBytes)
            : await pdfDoc.embedJpg(imageBytes);
        } catch {
          continue;
        }

        const originalDims = image.scale(1);
        const dims = getImageDimensions(
          img.size,
          originalDims.width,
          originalDims.height,
          img.customWidth,
          img.customHeight
        );
        const xPos = getXPosition(img.position, dims.width, pageWidth, margin);

        page.drawImage(image, {
          x: xPos,
          y: margin,
          width: dims.width,
          height: dims.height,
        });
      }
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=documento.pdf",
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Error al generar el PDF" },
      { status: 500 }
    );
  }
}
