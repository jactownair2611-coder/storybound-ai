const $ = (id) => document.getElementById(id);
const navButtons = [...document.querySelectorAll('.nav-link')];

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  navButtons.forEach(b => b.classList.toggle('active', b.dataset.view === name));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
navButtons.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => showView(el.dataset.go)));

let selectedFile = null;
let previewUrl = null;
let generatedUrl = null;
let mode = 'image';
const input = $('imageInput');
const dropzone = $('dropzone');

function showNotice(message) {
  const notice = $('resultNotice');
  notice.textContent = message;
  notice.hidden = false;
}
function clearNotice() {
  $('resultNotice').hidden = true;
  $('resultNotice').textContent = '';
}
function formatSize(bytes) {
  return bytes < 1048576 ? (bytes / 1024).toFixed(0) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
}
function setImage(file) {
  if (!file) return;
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    showNotice('Please choose a PNG, JPG, or WEBP image.');
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    showNotice('That image is larger than the 15 MB preview limit.');
    return;
  }
  selectedFile = file;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  $('imagePreview').src = previewUrl;
  $('uploadEmpty').hidden = true;
  $('imagePreviewWrap').hidden = false;
  $('fileName').textContent = file.name + ' · ' + formatSize(file.size);
  $('removeImage').hidden = false;
  clearNotice();
}
input.addEventListener('change', () => setImage(input.files && input.files[0]));
$('removeImage').addEventListener('click', (event) => {
  event.preventDefault();
  event.stopPropagation();
  selectedFile = null;
  input.value = '';
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  $('imagePreview').removeAttribute('src');
  $('imagePreviewWrap').hidden = true;
  $('uploadEmpty').hidden = false;
  $('fileName').textContent = 'No image selected';
  $('removeImage').hidden = true;
  clearNotice();
});
['dragenter', 'dragover'].forEach(type => dropzone.addEventListener(type, event => {
  event.preventDefault();
  dropzone.classList.add('dragover');
}));
['dragleave', 'drop'].forEach(type => dropzone.addEventListener(type, event => {
  event.preventDefault();
  dropzone.classList.remove('dragover');
}));
dropzone.addEventListener('drop', event => setImage(event.dataTransfer.files && event.dataTransfer.files[0]));

document.querySelectorAll('.mode-button').forEach(button => button.addEventListener('click', () => {
  mode = button.dataset.mode;
  document.querySelectorAll('.mode-button').forEach(item => item.classList.toggle('selected', item === button));
  $('videoOptions').hidden = mode !== 'video';
  $('generateButton').innerHTML = mode === 'image'
    ? 'Generate image <span>✦</span>'
    : 'Video generation (not connected) <span>▷</span>';
  $('generateButton').disabled = mode === 'video';
  clearNotice();
}));
$('promptInput').addEventListener('input', () => {
  $('charCount').textContent = $('promptInput').value.length + ' / 1200';
});

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('The selected image could not be read.'));
    reader.onload = () => {
      const value = String(reader.result || '');
      const comma = value.indexOf(',');
      if (comma < 0) return reject(new Error('The selected image could not be encoded.'));
      resolve(value.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}

$('generateButton').addEventListener('click', async () => {
  const prompt = $('promptInput').value.trim();
  const accessCode = $('accessCode').value.trim();
  if (!prompt) {
    showNotice('Write a description of the image you want to create.');
    $('promptInput').focus();
    return;
  }
  if (!accessCode) {
    showNotice('Enter the private studio access code configured by your trusted adult. Do not enter an API key.');
    $('accessCode').focus();
    return;
  }
  if (!$('sendConsent').checked) {
    showNotice('Please confirm that you understand the prompt and selected image will be sent to the configured AI provider when you generate.');
    $('sendConsent').focus();
    return;
  }
  if (selectedFile && selectedFile.size > 2600000) {
    showNotice('This image is fine for local preview, but it is too large for the first generation endpoint. Please choose a JPG, PNG, or WEBP under 2.5 MB.');
    return;
  }

  const button = $('generateButton');
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Creating your image…';
  clearNotice();
  $('generatedResult').hidden = true;

  try {
    const style = $('styleSelect').value;
    const finalPrompt = style === 'Keep the original style'
      ? prompt
      : prompt + '\n\nVisual direction: ' + style + '.';
    const payload = { prompt: finalPrompt };
    if (selectedFile) {
      payload.image = {
        name: selectedFile.name,
        mimeType: selectedFile.type,
        base64: await readFileAsBase64(selectedFile)
      };
    }

    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Storybound-Access-Code': accessCode
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      let detail = 'The image service could not complete that request.';
      try {
        const errorBody = await response.json();
        if (errorBody && typeof errorBody.error === 'string') detail = errorBody.error;
      } catch (_) { /* Use the generic message for non-JSON responses. */ }
      if (response.status === 404) detail = 'The secure image API is not deployed at this address yet. Open the Vercel deployment after the setup steps are complete.';
      if (response.status === 401) detail = 'That studio access code was not accepted. Check the private access code with the adult who configured the site.';
      throw new Error(detail);
    }

    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('The image service returned an unexpected response.');
    if (generatedUrl) URL.revokeObjectURL(generatedUrl);
    generatedUrl = URL.createObjectURL(blob);
    $('generatedImage').src = generatedUrl;
    $('downloadGenerated').href = generatedUrl;
    $('generatedResult').hidden = false;
    showNotice('Your image is ready. It is shown below and can be downloaded.');
  } catch (error) {
    showNotice(error instanceof Error ? error.message : 'Something went wrong while generating the image.');
  } finally {
    button.innerHTML = original;
    button.disabled = mode === 'video';
  }
});

// Selected source images and results remain in memory only; nothing is saved to browser storage.
