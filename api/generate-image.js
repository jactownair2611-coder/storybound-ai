const crypto = require("node:crypto");

const MAX_IMAGE_BYTES = 2_600_000;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-flare";

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.end(JSON.stringify(payload));
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) return false;
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function allowedOrigin(origin) {
  if (!origin) return true;
  const configured = (process.env.APP_ORIGIN || "")
    .split(",")
    .map(value => value.trim().replace(/\/$/, ""))
    .filter(Boolean);
  if (process.env.VERCEL_URL) configured.push("https://" + process.env.VERCEL_URL);
  if (configured.length === 0) return false;
  return configured.includes(origin.replace(/\/$/, ""));
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Use POST for image generation." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return sendJson(res, 503, { error: "The image provider has not been configured by the site administrator yet." });
  }
  if (!process.env.STORYBOUND_ACCESS_CODE || process.env.STORYBOUND_ACCESS_CODE.length < 12) {
    return sendJson(res, 503, { error: "The private studio access code is not configured. Ask the site administrator to finish setup." });
  }
  if (!allowedOrigin(req.headers.origin)) {
    return sendJson(res, 403, { error: "This site address is not permitted to use the image service." });
  }

  const suppliedCode = req.headers["x-storybound-access-code"];
  if (!constantTimeEqual(suppliedCode, process.env.STORYBOUND_ACCESS_CODE)) {
    return sendJson(res, 401, { error: "The studio access code was not accepted." });
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > 4_000_000) {
    return sendJson(res, 413, { error: "The request is too large. Choose an image under 2.5 MB." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); }
    catch { return sendJson(res, 400, { error: "The request body must be valid JSON." }); }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return sendJson(res, 400, { error: "The request body is missing or invalid." });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 1400) {
    return sendJson(res, 400, { error: "Write a prompt between 1 and 1,400 characters." });
  }

  const form = new FormData();
  form.append("model", MODEL);
  form.append("prompt", prompt);
  form.append("quality", "low");
  form.append("size", "1024x1024");
  form.append("output_format", "jpeg");
  form.append("output_compression", "70");
  let endpoint = "https://api.openai.com/v1/images/generations";
  let requestBody = JSON.stringify({
    model: MODEL,
    prompt,
    quality: "low",
    size: "1024x1024",
    output_format: "jpeg",
    output_compression: 70,
    n: 1
  });
  let contentType = "application/json";

  if (body.image != null) {
    const image = body.image;
    if (!image || typeof image !== "object" ||
        typeof image.base64 !== "string" ||
        !ALLOWED_IMAGE_TYPES.has(image.mimeType)) {
      return sendJson(res, 400, { error: "Reference images must be JPG, PNG, or WEBP." });
    }

    const base64 = image.base64;
    if (base64.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 8 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      return sendJson(res, 413, { error: "The reference image is too large or invalid. Keep it under 2.5 MB." });
    }
    const bytes = Buffer.from(base64, "base64");
    if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
      return sendJson(res, 413, { error: "Keep the reference image under 2.5 MB." });
    }

    const safeName = typeof image.name === "string"
      ? image.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80)
      : "storybound-reference";
    form.append("image", new Blob([bytes], { type: image.mimeType }), safeName || "storybound-reference");
    endpoint = "https://api.openai.com/v1/images/edits";
    requestBody = form;
    contentType = null; // fetch supplies the multipart boundary.
  }

  try {
    const headers = { Authorization: "Bearer " + process.env.OPENAI_API_KEY };
    if (contentType) headers["Content-Type"] = contentType;

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: requestBody
    });
    const payload = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const providerMessage = payload && payload.error && typeof payload.error.message === "string"
        ? payload.error.message
        : "The image provider could not complete the request.";
      const safeMessage = upstream.status === 401 || upstream.status === 403
        ? "The image provider rejected the server credentials or requires account verification."
        : upstream.status === 429
          ? "The image service is busy or its usage limit has been reached. Try again later."
          : "Image generation failed: " + providerMessage.slice(0, 220);
      return sendJson(res, upstream.status === 429 ? 429 : 502, { error: safeMessage });
    }

    const encoded = payload && payload.data && payload.data[0] && payload.data[0].b64_json;
    if (typeof encoded !== "string" || !encoded) {
      return sendJson(res, 502, { error: "The image provider returned no image data." });
    }

    const imageBytes = Buffer.from(encoded, "base64");
    if (!imageBytes.length || imageBytes.length > 4_200_000) {
      return sendJson(res, 502, { error: "The generated image was too large to return. Try a simpler prompt." });
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "image/jpeg");
    res.setHeader("Content-Disposition", 'inline; filename="storybound-generated.jpg"');
    res.setHeader("Content-Length", String(imageBytes.length));
    res.end(imageBytes);
  } catch (error) {
    return sendJson(res, 502, { error: "The image service could not be reached. Please try again later." });
  }
};

module.exports.config = {
  api: {
    bodyParser: { sizeLimit: "4mb" }
  }
};
