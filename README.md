# STORYBOUND AI

A teen-friendly character chat and creative story playground.

## Current features
- Responsive Discover, Media Studio, and Memory pages.
- Local reference-image preview.
- Prompt and visual-style controls.
- Server-side Pollinations image generation and reference-image editing.
- Generated-image preview and download.
- Video controls are a placeholder and do not generate video yet.

## Experimental model project: Storybound AI v0.1

This repository also contains the first from-scratch model experiment. Version 0.1 is a small, text-only decoder Transformer with random initialization and a character-level tokenizer. It is an educational prototype, not a capable assistant and not yet multimodal.

### Train locally

1. Install Python 3.10 or newer.
2. From the repository root, install dependencies:

   ```bash
   python -m pip install -r requirements.txt
   ```

3. Run a short smoke-test training session:

   ```bash
   python training/train_text.py --steps 200
   ```

4. The script saves a model checkpoint and tokenizer under `checkpoints/`. These files are ignored by Git and remain on your computer.

The included `data/sample.txt` is a tiny original smoke-test corpus. It only verifies that the training loop runs; it is far too small to teach useful language ability. To train meaningfully, prepare a larger UTF-8 text file made from original, public-domain, or properly licensed material, then run:

```bash
python training/train_text.py --data data/my_training_text.txt --steps 1000
```

Training time depends on your computer. The script uses CUDA, Apple Metal (MPS), or CPU when available. Start with the short smoke test before increasing steps. Do not expect useful conversational answers from this tiny prototype.

### Training data rules
- Use material you wrote, public-domain material, or datasets whose licenses permit the intended training and redistribution.
- Record each dataset's source and license.
- Never include private conversations, personal information, passwords, API keys, or other secrets.

See [MODEL_CARD.md](MODEL_CARD.md) for limitations and [data/README.md](data/README.md) for data guidance. Image, audio, and video modeling are future stages; they are not implemented in v0.1.

## Image generation provider
The Media Studio calls `/api/generate-image`. The server function calls Pollinations' OpenAI-compatible image generation and editing endpoints. The default model is `microsoft/mai-image-2.7-flash`, which supports text and image inputs according to Pollinations' live model catalog.

Server environment variables:
- `POLLINATIONS_API_KEY`: secret provider key. Keep it server-side only.
- `STORYBOUND_ACCESS_CODE`: private access phrase, at least 12 characters. This is not the provider key.
- `APP_ORIGIN`: exact deployed site origin, such as `https://your-project.vercel.app`.
- `POLLINATIONS_IMAGE_MODEL`: optional model override; defaults to `microsoft/mai-image-2.7-flash`.

The API requests enable Pollinations' text safety checks for privacy, secrets, sexual content, violence, and shield filtering. These checks inspect request text, not generated image output. Do not treat them as a guarantee that every output is suitable. The endpoint also applies a small in-memory request limit, but this is not a substitute for full user authentication and durable rate limiting.

## Deployment and account setup
GitHub Pages only serves static files. Deploy the repository on a serverless host such as Vercel to run the private API function.

A trusted adult should handle the Pollinations account, provider key, usage budget, and deployment environment variables. Provider usage may consume credits; check the provider's current pricing and limits before enabling it. Never paste the provider key into GitHub source code, the website, or a chat.

For a private test:
1. Import `jactownair2611-coder/storybound-ai` into Vercel.
2. Add `POLLINATIONS_API_KEY` and `STORYBOUND_ACCESS_CODE` in Vercel → Settings → Environment Variables.
3. Set `APP_ORIGIN` to the exact Vercel site origin.
4. Redeploy after saving the variables.
5. Open the Vercel deployment, go to Media Studio, enter the private studio access code, write a prompt, and check the consent box before generating.
6. To edit an image, select a JPG, PNG, or WEBP reference image under 2.5 MB before generating.

The access-code field is only a basic gate for a private test, not full account authentication. Do not publicly share the deployment until proper sign-in, durable per-user rate limits, and output review are implemented.

## Image privacy
Selecting an image creates a local browser preview. When Generate is pressed after consent, the prompt and selected image are sent to Pollinations for processing. The app does not save uploaded or generated images.

## Video
The video interface is present as a placeholder only. No video provider is connected in this version.
