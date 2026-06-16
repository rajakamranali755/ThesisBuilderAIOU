/**
 * fieldFileImport.js
 *
 * Read a user-selected file and return its plain-text content so it can fill a
 * single field (a preliminary page, or a chapter / section / sub-section body).
 *
 * Supported: .txt, .md, .docx
 *   • .txt / .md  → read directly as text
 *   • .docx       → extracted as raw text via mammoth (formatting is dropped;
 *                   these fields hold plain prose, not styled markup)
 *   • .doc        → unsupported (ask the user to re-save as .docx)
 */

function cleanText(s = "") {
  return s
    .replace(/\r\n?/g, "\n")     // normalise CRLF / CR to LF
    .replace(/[ \t]+\n/g, "\n")  // strip trailing spaces on each line
    .replace(/\n{3,}/g, "\n\n")  // collapse runs of blank lines
    .trim();
}

export async function readFieldFile(file) {
  const name = (file?.name || "").toLowerCase();
  const ext = name.includes(".") ? name.split(".").pop() : "";

  if (ext === "txt" || ext === "md") {
    return cleanText(await file.text());
  }

  if (ext === "docx") {
    const m = await import("mammoth");
    const mammoth = m.default || m;
    const arrayBuffer = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer });
    return cleanText(value);
  }

  if (ext === "doc") {
    throw new Error("Old .doc files aren't supported — please re-save as .docx (or upload a .txt).");
  }

  throw new Error("Unsupported file. Please upload a .txt or .docx file.");
}
