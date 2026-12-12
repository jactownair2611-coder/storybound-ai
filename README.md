# STORYBOUND AI

A teen-friendly character chat and creative story playground.

## Current features
- Responsive Discover, Media Studio, and Memory pages.
- Local reference-image preview.
- Prompt and visual-style controls.
- Secure server-side image generation through OpenAI GPT Image.
- Generated-image preview and download.
- A private studio access-code gate; the provider API key stays server-side.
- Video controls are a placeholder and do not generate video yet.

## Image generation architecture
The static site calls `/api/generate-image`. The server function calls the OpenAI Images API with the provider credential stored only as a server environment variable:
- `OPENAI_API_KEY`: private provider API key.
- `STORYBOUND_ACCESS_CODE`: a private access phrase, at least 12 characters, that is entered into the site. This is not the provider API key.
- `APP_ORIGIN`: optional allowed site origin, such as `https://your-project.vercel.app`. The function also recognizes Vercel's deployment URL.

The function supports text-to-image and image-to-image editing. It sends one low-quality 1024px square image per request to help keep test generations smaller. The API code never stores uploaded or generated images.

## Important: deployment and account setup
GitHub Pages only serves static files, so it cannot run this private API function. Deploy this same repository on Vercel to use image generation:

1. Have a trusted adult handle the API account, provider key, billing settings, and usage limits. API image generation is billed separately from a ChatGPT subscription. Never paste the provider key into this repository, the website, or a chat.
2. Have that adult sign in to Vercel and import `jactownair2611-coder/storybound-ai` from GitHub.
3. Deploy the project with the default settings. Vercel supports Node.js functions in the `api` directory.
4. In the Vercel project, open **Settings → Environment Variables** and add `OPENAI_API_KEY` and `STORYBOUND_ACCESS_CODE`. The access code should be a long, private phrase and must not be the same as the API key. It is only a basic gate for a private test and is visible to an authorized browser user while making requests; do not treat it as full account authentication. Do not publicly share the deployment until proper sign-in and per-user usage limits are added. Optionally set `APP_ORIGIN` to the exact deployed site origin.
5. Redeploy after adding environment variables.
6. Open the Vercel site URL, choose Media Studio, enter the private studio access code, select an image (optional), write a prompt, check the image-sharing consent box, and press Generate.

If the provider requires organization verification, the account owner must complete it before image requests can work.

## Image privacy
Your selected image is previewed locally until you press Generate. At that point, the image and prompt are sent to the configured image provider for processing. Use only images you have permission to upload; avoid private or identifying images. Generated output is returned to the browser and is not saved by this app.

## Video
The video interface is present as a placeholder only. No video provider is connected in this version.

## GitHub Pages
The Pages workflow can continue to publish the static preview, but image generation requires the Vercel deployment because the backend route does not run on GitHub Pages.
