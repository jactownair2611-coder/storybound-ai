# STORYBOUND AI

A browser-based character chat and story playground.

## Current preview
- Responsive home page with Discover, Media Studio, and Memory sections.
- The Media Studio accepts PNG, JPG, WEBP, and GIF references up to 15 MB.
- Image previews are created locally in the browser. They are not sent to a server.
- Prompt, art-style, and short-video length controls are included.
- The memory page outlines conversation history and long-term character memory.

## AI generation status
Image and video generation are not active in this preview. The generate button explains when an AI connection is not configured. A secure server-side API proxy is required before generation can be enabled.

Never put provider API keys in this public repository or in browser JavaScript. Store credentials as encrypted secrets in a private backend host, and have the browser call only that backend. A GitHub repository is source code storage; it is not a secure API server.

## GitHub Pages
The workflow in .github/workflows/pages.yml deploys the site on pushes to main. In repository Settings > Pages, select GitHub Actions as the deployment source if prompted.

Expected site address:
https://jactownair2611-coder.github.io/storybound-ai/

## Privacy
This preview does not upload selected images. Removing or refreshing the page clears the selected image preview. Do not use sensitive images in a future generation service unless its privacy and retention behavior has been reviewed.
