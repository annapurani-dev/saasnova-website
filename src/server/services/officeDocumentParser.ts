import { inflateRawSync } from "zlib";

interface ZipEntry {
  name: string;
  compressionMethod: number;
  compressedSize: number;
  localHeaderOffset: number;
}

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_HEADER_SIGNATURE = 0x04034b50;

function parseZipEntries(buffer: Buffer): Map<string, Buffer> {
  const files = new Map<string, Buffer>();

  // Locate End of Central Directory record (within last 64 KB + 22 bytes).
  const minOffset = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minOffset; i--) {
    if (buffer.readUInt32LE(i) === EOCD_SIGNATURE) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("Invalid Office OpenXML archive (missing ZIP directory).");
  }

  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16);

  const entries: ZipEntry[] = [];
  let cursor = centralDirOffset;
  for (let i = 0; i < entryCount && cursor + 46 <= buffer.length; i++) {
    if (buffer.readUInt32LE(cursor) !== CENTRAL_DIR_SIGNATURE) break;
    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer
      .subarray(cursor + 46, cursor + 46 + fileNameLen)
      .toString("utf8");

    entries.push({
      name,
      compressionMethod,
      compressedSize,
      localHeaderOffset,
    });
    cursor += 46 + fileNameLen + extraLen + commentLen;
  }

  for (const entry of entries) {
    if (entry.name.endsWith("/")) continue;
    const offset = entry.localHeaderOffset;
    if (
      offset + 30 > buffer.length ||
      buffer.readUInt32LE(offset) !== LOCAL_HEADER_SIGNATURE
    ) {
      continue;
    }

    const nameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + entry.compressedSize;
    if (dataEnd > buffer.length) continue;

    const rawSlice = buffer.subarray(dataStart, dataEnd);
    try {
      if (entry.compressionMethod === 0) {
        files.set(entry.name, rawSlice);
      } else if (entry.compressionMethod === 8) {
        files.set(entry.name, inflateRawSync(rawSlice));
      }
    } catch {
      // Skip corrupt or unsupported individual archive entries.
    }
  }

  return files;
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

function extractXmlParagraphs(xml: string, paragraphTag: string): string {
  const withBreaks = xml
    .replace(new RegExp(`</${paragraphTag}>`, "g"), "\n")
    .replace(/<w:br\b[^>]*\/>/g, "\n")
    .replace(/<a:br\b[^>]*\/>/g, "\n")
    .replace(/<w:tab\b[^>]*\/>/g, "  ")
    .replace(/<\/w:tc>/g, " | ")
    .replace(/<\/w:tr>/g, "\n");

  const lines = withBreaks.split("\n").map((segment) => {
    const matches = segment.match(/<(?:w|a):t\b[^>]*>([\s\S]*?)<\/(?:w|a):t>/g);
    if (!matches) return "";
    const joined = matches
      .map((tag) => tag.replace(/^<(?:w|a):t\b[^>]*>/, "").replace(/<\/(?:w|a):t>$/, ""))
      .join("");
    return decodeXmlEntities(joined).replace(/\s*\|\s*$/, "").trim();
  });

  return lines
    .filter((line, idx) => line.length > 0 || (idx > 0 && lines[idx - 1].length > 0))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractDocxText(buffer: Buffer): string {
  const entries = parseZipEntries(buffer);
  const parts: string[] = [];

  const orderedNames = [
    ...Array.from(entries.keys())
      .filter((n) => /^word\/header\d*\.xml$/i.test(n))
      .sort(),
    ...(entries.has("word/document.xml") ? ["word/document.xml"] : []),
    ...Array.from(entries.keys())
      .filter((n) => /^word\/footer\d*\.xml$/i.test(n))
      .sort(),
  ];

  for (const name of orderedNames) {
    const xmlBuf = entries.get(name);
    if (!xmlBuf) continue;
    const text = extractXmlParagraphs(xmlBuf.toString("utf8"), "w:p");
    if (text) parts.push(text);
  }

  return parts.join("\n\n").trim();
}

function slideNumber(name: string): number {
  const match = name.match(/(\d+)\.xml$/);
  return match ? parseInt(match[1], 10) : 0;
}

export function extractPptxText(buffer: Buffer): string {
  const entries = parseZipEntries(buffer);
  const slideNames = Array.from(entries.keys())
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/i.test(n))
    .sort((a, b) => slideNumber(a) - slideNumber(b));

  const sections: string[] = [];
  for (const name of slideNames) {
    const num = slideNumber(name);
    const slideXml = entries.get(name)?.toString("utf8") || "";
    const slideText = extractXmlParagraphs(slideXml, "a:p");

    const noteName = `ppt/notesSlides/notesSlide${num}.xml`;
    const noteXml = entries.get(noteName)?.toString("utf8") || "";
    const noteText = noteXml ? extractXmlParagraphs(noteXml, "a:p") : "";

    if (!slideText && !noteText) continue;
    const block = [`## Slide ${num}`];
    if (slideText) block.push(slideText);
    if (noteText) block.push(`Speaker Notes:\n${noteText}`);
    sections.push(block.join("\n\n"));
  }

  return sections.join("\n\n").trim();
}

/**
 * Best-effort text extraction for legacy OLE2 binary .doc / .ppt files.
 * Scans for readable ASCII and UTF-16LE runs while filtering binary headers.
 */
export function extractLegacyOfficeText(buffer: Buffer): string {
  // Some .doc/.ppt files are actually OpenXML ZIP or plain text/HTML under the hood.
  if (buffer.length >= 4 && buffer.readUInt32LE(0) === LOCAL_HEADER_SIGNATURE) {
    try {
      const asDocx = extractDocxText(buffer);
      if (asDocx) return asDocx;
    } catch {
      // try pptx below
    }
    try {
      const asPptx = extractPptxText(buffer);
      if (asPptx) return asPptx;
    } catch {
      // fall through to binary scan
    }
  }

  const snippets: string[] = [];
  const seen = new Set<string>();

  const pushChunk = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, " ").trim();
    if (cleaned.length < 6) return;
    if (!/[a-zA-Z]{3,}/.test(cleaned)) return;
    if (/^(Root Entry|WordDocument|PowerPoint Document|SummaryInformation|DocumentSummaryInformation|Microsoft|Times New Roman|Arial|Calibri|Normal|Heading)/i.test(cleaned)) {
      return;
    }
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      snippets.push(cleaned);
    }
  };

  // UTF-16LE runs (common in Word/PowerPoint binary streams)
  let current = "";
  for (let i = 0; i + 1 < buffer.length; i += 2) {
    const code = buffer.readUInt16LE(i);
    if ((code >= 32 && code <= 126) || code === 10 || code === 13 || code === 9) {
      current += code === 13 ? "\n" : String.fromCharCode(code);
    } else {
      if (current.length >= 6) pushChunk(current);
      current = "";
    }
  }
  if (current.length >= 6) pushChunk(current);

  // Fallback ASCII runs if UTF-16LE yielded very little
  if (snippets.join(" ").length < 80) {
    let ascii = "";
    for (let i = 0; i < buffer.length; i++) {
      const b = buffer[i];
      if ((b >= 32 && b <= 126) || b === 10 || b === 13 || b === 9) {
        ascii += b === 13 ? "\n" : String.fromCharCode(b);
      } else {
        if (ascii.length >= 8) pushChunk(ascii);
        ascii = "";
      }
    }
    if (ascii.length >= 8) pushChunk(ascii);
  }

  return snippets.join("\n\n").trim();
}

export function extractOfficeDocumentText(
  filename: string,
  buffer: Buffer
): { ext: string; text: string } {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "docx") {
    return { ext, text: extractDocxText(buffer) };
  }
  if (ext === "pptx") {
    return { ext, text: extractPptxText(buffer) };
  }
  if (ext === "doc" || ext === "ppt") {
    return { ext, text: extractLegacyOfficeText(buffer) };
  }
  return { ext, text: buffer.toString("utf8").trim() };
}
