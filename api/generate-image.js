function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Use POST for image generation." });
  }

  // Provider intentionally disconnected for now. The Media Studio upload
  // preview remains available while a new provider is selected and configured.
  return sendJson(res, 503, {
    error: "Image generation is temporarily offline while Storybound's image provider is being changed. Your local image preview still works."
  });
};

module.exports.config = {
  api: {
    bodyParser: { sizeLimit: "4mb" }
  }
};
