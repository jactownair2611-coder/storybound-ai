# STORYBOUND AI

A teen-friendly character chat and creative story playground.

## Current features
- Responsive Discover, Media Studio, and Memory pages.
- Local reference-image preview.
- Prompt and visual-style controls.
- Generated-image preview and download UI, ready for a future provider connection.
- Video controls are a placeholder and do not generate video yet.

## Media Studio status
Image generation is intentionally disconnected while a new provider is being selected. The `/api/generate-image` route currently returns an unavailable response and does not contact an AI provider. The browser can still select and preview reference images locally.

No provider API key or studio access code is currently required or used by this version. Do not add provider credentials until a provider has been chosen and its integration has been reviewed.

## Deployment
GitHub Pages can publish the static preview. The `/api` route requires a serverless host such as Vercel; the current route is only a placeholder and will not generate images until a provider is connected.

## Image privacy
Selecting an image only creates a local browser preview. With image generation disconnected, pressing Generate does not upload the image to an AI provider. When a provider is connected in a future version, the app should clearly explain what data is sent before the user confirms.

## Video
The video interface is present as a placeholder only. No video provider is connected in this version.
