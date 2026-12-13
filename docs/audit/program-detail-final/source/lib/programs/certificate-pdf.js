function cp1252(value) {
  const special = new Map([[0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97], [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f]]);
  const bytes = [];
  for (const character of String(value)) {
    const point = character.codePointAt(0);
    if (point <= 0x7f || (point >= 0xa0 && point <= 0xff)) bytes.push(point);
    else if (special.has(point)) bytes.push(special.get(point));
    else throw new Error("Certificate PDF text contains a character outside the embedded standard font encoding.");
  }
  return Buffer.from(bytes);
}

function hexText(value) {
  return cp1252(value).toString("hex").toUpperCase();
}

function textCommand(value, x, y, size, font = "F1", color = "0.08 0.18 0.32") {
  return `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm <${hexText(value)}> Tj ET\n`;
}

export function createCertificatePdf({ recipientName, programName, certificateNumber, issuedAt }) {
  const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(issuedAt));
  let stream = "0.08 0.37 0.65 RG 3 w 24 24 794 547 re S\n0.10 0.70 0.72 RG 1 w 36 36 770 523 re S\n";
  stream += textCommand("SERTIFIKAT PENYELESAIAN PROGRAM", 90, 465, 22, "F2", "0.08 0.37 0.65");
  stream += textCommand("Diberikan kepada", 90, 400, 15);
  stream += textCommand(recipientName, 90, 350, 30, "F2", "0.04 0.15 0.30");
  stream += textCommand("atas partisipasi dalam program", 90, 305, 15);
  stream += textCommand(programName, 90, 260, 22, "F2", "0.08 0.37 0.65");
  stream += textCommand(`Diterbitkan ${date}`, 90, 175, 14);
  stream += textCommand(`Nomor sertifikat: ${certificateNumber}`, 90, 125, 12);

  const streamBuffer = Buffer.from(stream, "ascii");
  const objects = [
    Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "ascii"),
    Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "ascii"),
    Buffer.from("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>", "ascii"),
    Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "ascii"),
    Buffer.from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>", "ascii"),
    Buffer.concat([Buffer.from(`<< /Length ${streamBuffer.length} >>\nstream\n`, "ascii"), streamBuffer, Buffer.from("endstream", "ascii")]),
  ];
  const chunks = [Buffer.from("%PDF-1.4\n%âãÏÓ\n", "latin1")];
  const offsets = [0];
  let length = chunks[0].length;
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(length);
    const object = Buffer.concat([
      Buffer.from(`${index + 1} 0 obj\n`, "ascii"), objects[index], Buffer.from("\nendobj\n", "ascii"),
    ]);
    chunks.push(object);
    length += object.length;
  }
  const xrefOffset = length;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) xref += `${String(offset).padStart(10, "0")} 00000 n \n`;
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "ascii"));
  return Buffer.concat(chunks);
}
