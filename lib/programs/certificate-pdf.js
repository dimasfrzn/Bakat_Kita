import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const TEMPLATE_PATH = path.join(
  process.cwd(),
  "public",
  "images",
  "certificated",
  "sertif.png"
);

let cachedTemplateImage = null;

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function loadPngAsPdfImage(filePath) {
  if (cachedTemplateImage) return cachedTemplateImage;
  if (!fs.existsSync(filePath)) return null;

  const buf = fs.readFileSync(filePath);
  // Check PNG signature
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 2;
  const idatChunks = [];

  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    if (dataEnd > buf.length) break;

    if (type === "IHDR") {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === "IDAT") {
      idatChunks.push(buf.subarray(dataStart, dataEnd));
    } else if (type === "IEND") {
      break;
    }
    offset = dataEnd + 4;
  }

  if (!width || !height || bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    return null;
  }

  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const unfilter = Buffer.alloc(height * stride);

  for (let y = 0; y < height; y += 1) {
    const filterType = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    const rowOut = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const val = raw[rowIn + x];
      const a = x >= bpp ? unfilter[rowOut + x - bpp] : 0;
      const b = y > 0 ? unfilter[rowOut - stride + x] : 0;
      const c = y > 0 && x >= bpp ? unfilter[rowOut - stride + x - bpp] : 0;
      let recon = val;
      if (filterType === 1) recon = (val + a) & 0xff;
      else if (filterType === 2) recon = (val + b) & 0xff;
      else if (filterType === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filterType === 4) recon = (val + paethPredictor(a, b, c)) & 0xff;
      unfilter[rowOut + x] = recon;
    }
  }

  // Convert to flattened RGB (alpha blended over white)
  const rgb = Buffer.alloc(width * height * 3);
  if (bpp === 3) {
    unfilter.copy(rgb);
  } else {
    for (let i = 0, j = 0; i < unfilter.length; i += 4, j += 3) {
      const a = unfilter[i + 3] / 255;
      rgb[j] = Math.round(unfilter[i] * a + 255 * (1 - a));
      rgb[j + 1] = Math.round(unfilter[i + 1] * a + 255 * (1 - a));
      rgb[j + 2] = Math.round(unfilter[i + 2] * a + 255 * (1 - a));
    }
  }

  const compressedRgb = zlib.deflateSync(rgb);
  cachedTemplateImage = { width, height, compressedRgb };
  return cachedTemplateImage;
}

function sanitizeWinAnsi(value) {
  return String(value ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...");
}

function cp1252(value) {
  const clean = sanitizeWinAnsi(value);
  const bytes = [];
  for (const character of clean) {
    const point = character.codePointAt(0);
    if (point <= 0x7f || (point >= 0xa0 && point <= 0xff)) {
      bytes.push(point);
    } else {
      bytes.push(0x3f); // '?' safe fallback so PDF never crashes on exotic Unicode
    }
  }
  return Buffer.from(bytes);
}

function hexText(value) {
  return cp1252(value).toString("hex").toUpperCase();
}

function estimateTextWidth(text, size, isBold = false) {
  let units = 0;
  for (const ch of sanitizeWinAnsi(text)) {
    if ("ilIj.,:;|! ".includes(ch)) units += 0.28;
    else if ("mwMW@".includes(ch)) units += 0.82;
    else if (ch >= "A" && ch <= "Z") units += 0.66;
    else units += 0.54;
  }
  return units * size * (isBold ? 1.04 : 1);
}

function textCommand(value, x, y, size, font = "F1", color = "0.08 0.18 0.32") {
  return `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm <${hexText(value)}> Tj ET\n`;
}

function centeredTextCommand(value, centerX, y, size, font = "F1", color = "0.08 0.18 0.32") {
  const w = estimateTextWidth(value, size, font === "F2");
  const x = Math.max(48, centerX - w / 2);
  return textCommand(value, x, y, size, font, color);
}

export function createCertificatePdf({
  recipientName,
  programName,
  certificateNumber,
  issuedAt,
  certificateType = "COMPLETION",
  projectTitle = null,
  finalScore = null,
}) {
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(issuedAt));

  const isAchievement = certificateType === "ACHIEVEMENT";
  const pageWidth = 842;
  const pageHeight = 561.33; // 1536:1024 exact 3:2 landscape ratio
  const centerX = pageWidth / 2;

  const tpl = loadPngAsPdfImage(TEMPLATE_PATH);
  let stream = "";

  if (tpl) {
    stream += `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im1 Do Q\n`;
  } else {
    stream +=
      "0.08 0.37 0.65 RG 3 w 24 24 794 513 re S\n0.10 0.70 0.72 RG 1 w 36 36 770 489 re S\n";
  }

  // Title between laurels
  const mainTitle = isAchievement ? "Certificate of Achievement" : "Certificate of Completion";
  stream += centeredTextCommand(mainTitle, centerX, 398, 25, "F2", "0.05 0.16 0.32");

  // Subtitle pill
  stream += centeredTextCommand(
    "This Certificate is Proudly Awarded to",
    centerX,
    361,
    10.5,
    "F1",
    "0.15 0.25 0.40"
  );

  // Recipient Name (above horizontal line)
  const nameFontSize = String(recipientName || "").length > 28 ? 22 : 27;
  stream += centeredTextCommand(
    recipientName || "Peserta BakatKita",
    centerX,
    296,
    nameFontSize,
    "F2",
    "0.04 0.14 0.30"
  );

  // Completion / Achievement statement
  const statement = isAchievement
    ? "for the successful completion and achievement of the Final Project in the BakatKita program"
    : "for the successful completion of all learning modules and evaluations in the BakatKita program";
  stream += centeredTextCommand(statement, centerX, 263, 11, "F1", "0.22 0.30 0.42");

  // Program Name inside large blue pill
  const progFontSize = String(programName || "").length > 36 ? 13.5 : 16;
  stream += centeredTextCommand(
    programName || "Program BakatKita",
    centerX,
    218,
    progFontSize,
    "F2",
    "0.05 0.16 0.32"
  );

  // Secondary line & achievement title
  if (isAchievement && projectTitle) {
    stream += centeredTextCommand("with the achievement of", centerX, 186, 10, "F1", "0.28 0.36 0.48");
    const detailText =
      finalScore !== null && finalScore !== undefined
        ? `${projectTitle} (Score: ${finalScore})`
        : projectTitle;
    const detailFont = detailText.length > 55 ? 11.5 : 13.5;
    stream += centeredTextCommand(detailText, centerX, 166, detailFont, "F2", "0.05 0.16 0.32");
  } else {
    stream += centeredTextCommand(
      "with verified completion of curriculum & stage evaluations",
      centerX,
      172,
      11,
      "F1",
      "0.22 0.30 0.42"
    );
  }

  // Bottom Left: Issued on + Certificate ID (next to template icons)
  stream += textCommand("Issued on", 108, 92, 9.5, "F1", "0.35 0.43 0.54");
  stream += textCommand(date, 108, 76, 10.5, "F2", "0.05 0.16 0.32");

  stream += textCommand("Certificate ID", 342, 92, 9.5, "F1", "0.35 0.43 0.54");
  stream += textCommand(certificateNumber || "-", 342, 76, 10.5, "F2", "0.05 0.16 0.32");

  // Bottom Right: CEO Signature label under signature graphic
  stream += centeredTextCommand("Dimas Wahyu Firziansyah", 670, 62, 10.5, "F2", "0.05 0.16 0.32");
  stream += centeredTextCommand("CEO BakatKita", 670, 48, 9.5, "F1", "0.28 0.36 0.48");

  const streamBuffer = Buffer.from(stream, "ascii");
  const objects = [
    Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "ascii"),
    Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "ascii"),
    Buffer.from(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> ${
        tpl ? "/XObject << /Im1 7 0 R >> " : ""
      }>> /Contents 6 0 R >>`,
      "ascii"
    ),
    Buffer.from(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "ascii"
    ),
    Buffer.from(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "ascii"
    ),
    Buffer.concat([
      Buffer.from(`<< /Length ${streamBuffer.length} >>\nstream\n`, "ascii"),
      streamBuffer,
      Buffer.from("\nendstream", "ascii"),
    ]),
  ];

  if (tpl) {
    objects.push(
      Buffer.concat([
        Buffer.from(
          `<< /Type /XObject /Subtype /Image /Width ${tpl.width} /Height ${tpl.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${tpl.compressedRgb.length} >>\nstream\n`,
          "ascii"
        ),
        tpl.compressedRgb,
        Buffer.from("\nendstream", "ascii"),
      ])
    );
  }

  const chunks = [Buffer.from("%PDF-1.4\n%âãÏÓ\n", "latin1")];
  const offsets = [0];
  let length = chunks[0].length;
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(length);
    const object = Buffer.concat([
      Buffer.from(`${index + 1} 0 obj\n`, "ascii"),
      objects[index],
      Buffer.from("\nendobj\n", "ascii"),
    ]);
    chunks.push(object);
    length += object.length;
  }
  const xrefOffset = length;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    xref += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "ascii"));
  return Buffer.concat(chunks);
}
