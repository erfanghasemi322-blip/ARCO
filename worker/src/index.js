import { getDocumentProxy, extractText } from "unpdf";

const FILE_HASH = "MTQ1MzA5NjI2NHw";
const DRIME_DOWNLOAD_URL =
  "https://app.drime.cloud/api/v1/file-entries/download/";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://erfanghasemi322-blip.github.io",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/") {
      return json({ status: "online", service: "ARCO PDF Reader" });
    }

    if (url.pathname !== "/extract-test") {
      return json({ error: "Not found" }, 404);
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405);
    }

    if (!env.DRIME_API_TOKEN) {
      return json({ error: "Drime token is not configured" }, 500);
    }

    try {
      const download = await fetch(DRIME_DOWNLOAD_URL + FILE_HASH, {
        headers: {
          Authorization: "Bearer " + env.DRIME_API_TOKEN,
          Accept: "application/pdf"
        }
      });

      if (!download.ok) {
        return json({
          error: "Drime download failed",
          upstream_status: download.status
        }, 502);
      }

      const contentLength = Number(download.headers.get("Content-Length") || 0);
      if (contentLength > 20 * 1024 * 1024) {
        return json({
          error: "Test file is larger than the 20 MB test limit",
          file_size: contentLength
        }, 413);
      }

      const bytes = new Uint8Array(await download.arrayBuffer());
      const pdf = await getDocumentProxy(bytes, {
        useSystemFonts: true,
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
        useWorkerFetch: true
      });

      try {
        const result = await extractText(pdf, { mergePages: true });
        const extracted = typeof result.text === "string"
          ? result.text
          : result.text.join("\n");

        return json({
          success: true,
          file_size: bytes.byteLength,
          total_pages: result.totalPages,
          extracted_characters: extracted.length,
          preview: extracted.slice(0, 240)
        });
      } finally {
        await pdf.loadingTask.destroy();
      }
    } catch (error) {
      return json({
        success: false,
        error: "PDF extraction failed",
        detail: String(error?.message || error).slice(0, 300)
      }, 500);
    }
  }
};
