import "./style.css";
import QRCode from "qrcode";

const app = document.getElementById("app");

app.innerHTML = `
  <div class="page">
    <header class="header">
      <div class="logo">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
          <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
          <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
          <rect x="5" y="5" width="3" height="3" fill="currentColor"/>
          <rect x="16" y="5" width="3" height="3" fill="currentColor"/>
          <rect x="5" y="16" width="3" height="3" fill="currentColor"/>
          <rect x="14" y="14" width="3" height="3" fill="currentColor"/>
          <rect x="18" y="14" width="3" height="3" fill="currentColor"/>
          <rect x="14" y="18" width="3" height="3" fill="currentColor"/>
        </svg>
        <h1>QR Generator</h1>
      </div>
          <p class="subtitle">Paste a link to auto-import its logo into the QR code.</p>
    </header>

    <main class="main">
      <section class="panel controls">
        <label class="field">
          <span class="label">Content</span>
          <textarea
            id="content"
            rows="4"
            placeholder="Enter a URL, text, email, phone number..."
          >https://example.com</textarea>
        </label>

        <div class="field-row">
          <label class="field">
            <span class="label">Size</span>
            <div class="range-wrap">
              <input type="range" id="size" min="128" max="512" value="256" step="16" />
              <span id="size-value" class="range-value">256px</span>
            </div>
          </label>

          <label class="field">
            <span class="label">Error correction</span>
            <select id="error-level">
              <option value="L">Low (7%)</option>
              <option value="M" selected>Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
          </label>
        </div>

        <div class="field-row">
          <label class="field color-field">
            <span class="label">Foreground</span>
            <div class="color-input">
              <input type="color" id="fg-color" value="#0f172a" />
              <input type="text" id="fg-hex" value="#0f172a" maxlength="7" />
            </div>
          </label>

          <label class="field color-field">
            <span class="label">Background</span>
            <div class="color-input">
              <input type="color" id="bg-color" value="#ffffff" />
              <input type="text" id="bg-hex" value="#ffffff" maxlength="7" />
            </div>
          </label>
        </div>

        <div class="presets">
          <span class="label">Quick presets</span>
          <div class="preset-buttons">
            <button type="button" class="preset" data-preset="url">URL</button>
            <button type="button" class="preset" data-preset="wifi">Wi-Fi</button>
            <button type="button" class="preset" data-preset="email">Email</button>
            <button type="button" class="preset" data-preset="phone">Phone</button>
          </div>
        </div>

        <div class="logo-section">
          <div class="logo-header">
            <label class="show-logo-label">
              <input type="checkbox" id="logo-enabled" checked />
              <span>Show logo</span>
            </label>
          </div>

          <div id="logo-controls" class="logo-controls">
            <div class="logo-upload-row">
              <div class="logo-preview-wrap">
                <img id="logo-preview" src="" alt="Logo preview" class="logo-preview hidden" />
                <span id="logo-preview-placeholder" class="logo-preview-placeholder">—</span>
              </div>
              <div class="logo-upload-actions">
                <label class="btn btn-secondary btn-upload">
                  Upload logo
                  <input type="file" id="logo-upload" accept="image/*" hidden />
                </label>
                <button type="button" id="logo-reset" class="btn btn-ghost">Fetch from link</button>
              </div>
            </div>

            <label class="field">
              <span class="label">Logo size</span>
              <div class="range-wrap">
                <input type="range" id="logo-size" min="12" max="28" value="18" step="1" />
                <span id="logo-size-value" class="range-value">18%</span>
              </div>
            </label>
          </div>
        </div>
      </section>

      <section class="panel preview">
        <div class="preview-card">
          <div id="qr-container" class="qr-container">
            <canvas id="qr-canvas"></canvas>
            <div id="logo-spinner" class="logo-spinner hidden" aria-hidden="true">
              <span class="logo-spinner-ring"></span>
            </div>
          </div>
          <p id="empty-state" class="empty-state hidden">Enter content to generate a QR code</p>
        </div>

        <div class="actions">
          <button type="button" id="download-png" class="btn btn-primary" disabled>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3v12m0 0l4-4m-4 4l-4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Download PNG
          </button>
          <button type="button" id="copy-image" class="btn btn-secondary" disabled>
            Copy to clipboard
          </button>
        </div>
      </section>
    </main>
  </div>
`;

const contentEl = document.getElementById("content");
const sizeEl = document.getElementById("size");
const sizeValueEl = document.getElementById("size-value");
const errorLevelEl = document.getElementById("error-level");
const fgColorEl = document.getElementById("fg-color");
const bgColorEl = document.getElementById("bg-color");
const fgHexEl = document.getElementById("fg-hex");
const bgHexEl = document.getElementById("bg-hex");
const canvasEl = document.getElementById("qr-canvas");
const logoSpinnerEl = document.getElementById("logo-spinner");
const emptyStateEl = document.getElementById("empty-state");
const downloadBtn = document.getElementById("download-png");
const copyBtn = document.getElementById("copy-image");
const logoEnabledEl = document.getElementById("logo-enabled");
const logoControlsEl = document.getElementById("logo-controls");
const logoPreviewEl = document.getElementById("logo-preview");
const logoPreviewPlaceholderEl = document.getElementById("logo-preview-placeholder");
const logoUploadEl = document.getElementById("logo-upload");
const logoResetEl = document.getElementById("logo-reset");
const logoSizeEl = document.getElementById("logo-size");
const logoSizeValueEl = document.getElementById("logo-size-value");

const LOGO_SIZE_DEFAULT = 18;

const PRESETS = {
  url: "https://example.com",
  wifi: "WIFI:T:WPA;S:MyNetwork;P:password123;;",
  email: "mailto:hello@example.com?subject=Hello&body=Hi there!",
  phone: "tel:+15551234567",
};

let debounceTimer;
let logoFetchId = 0;
let logoImage = null;
let manualLogo = false;

function parseHttpUrl(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url;
    }
  } catch {
    return null;
  }

  return null;
}

function getLogoSources(domain) {
  return [
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
    `https://${domain}/apple-touch-icon.png`,
    `https://${domain}/favicon.ico`,
  ];
}

function showLogoSpinner() {
  logoSpinnerEl.classList.remove("hidden");
  logoSpinnerEl.setAttribute("aria-hidden", "false");
}

function hideLogoSpinner() {
  logoSpinnerEl.classList.add("hidden");
  logoSpinnerEl.setAttribute("aria-hidden", "true");
}

function updateLogoPreview(image) {
  if (!image) {
    logoPreviewEl.classList.add("hidden");
    logoPreviewPlaceholderEl.classList.remove("hidden");
    logoPreviewEl.removeAttribute("src");
    return;
  }

  const previewCanvas = document.createElement("canvas");
  previewCanvas.width = 64;
  previewCanvas.height = 64;
  const ctx = previewCanvas.getContext("2d");
  ctx.drawImage(image, 0, 0, 64, 64);
  logoPreviewEl.src = previewCanvas.toDataURL("image/png");
  logoPreviewEl.classList.remove("hidden");
  logoPreviewPlaceholderEl.classList.add("hidden");
}

function loadImage(src, useCors = false) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load logo image"));
    img.src = src;
  });
}

async function fetchAsDataUrl(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not fetch logo");

  const blob = await response.blob();
  if (!blob.type.startsWith("image/") && blob.size < 64) {
    throw new Error("Invalid image");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function loadImageFromUrl(url) {
  try {
    const dataUrl = await fetchAsDataUrl(url);
    return loadImage(dataUrl);
  } catch {
    return loadImage(url, true);
  }
}

function createLetterLogo(domain) {
  const letter = domain.replace(/^www\./i, "")[0]?.toUpperCase() || "?";
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#6366f1";
  ctx.beginPath();
  ctx.arc(64, 64, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 72px DM Sans, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, 64, 66);

  return loadImage(canvas.toDataURL("image/png"));
}

async function fetchLogoForDomain(domain) {
  for (const src of getLogoSources(domain)) {
    try {
      const img = await loadImageFromUrl(src);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        return img;
      }
    } catch {
      // try next source
    }
  }

  return createLetterLogo(domain);
}

function drawLogoOnCanvas(canvas, image, sizePercent = LOGO_SIZE_DEFAULT) {
  const ctx = canvas.getContext("2d");
  const canvasSize = canvas.width;
  const logoSize = canvasSize * (sizePercent / 100);
  const logoX = (canvasSize - logoSize) / 2;
  const logoY = (canvasSize - logoSize) / 2;

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(canvasSize / 2, canvasSize / 2, logoSize / 2 + 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.drawImage(image, logoX, logoY, logoSize, logoSize);
}

async function applyLogoToCanvas(fetchId) {
  if (!logoEnabledEl.checked || !logoImage) return;
  if (fetchId !== logoFetchId) return;

  drawLogoOnCanvas(canvasEl, logoImage, Number(logoSizeEl.value));
}

async function loadLogoForUrl(url, fetchId) {
  showLogoSpinner();

  try {
    const domain = url.hostname;
    const img = await fetchLogoForDomain(domain);
    if (fetchId !== logoFetchId) return;

    logoImage = img;
    updateLogoPreview(img);
    await applyLogoToCanvas(fetchId);
  } catch {
    // silent fail — QR still works without logo
  } finally {
    if (fetchId === logoFetchId) hideLogoSpinner();
  }
}

function isValidHex(hex) {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

function syncColor(fromPicker, toHex) {
  toHex.value = fromPicker.value;
}

function syncHex(fromHex, toPicker) {
  if (isValidHex(fromHex.value)) {
    toPicker.value = fromHex.value;
    generate();
  }
}

async function generate() {
  const text = contentEl.value.trim();
  const fetchId = ++logoFetchId;

  if (!text) {
    hideLogoSpinner();
    canvasEl.classList.add("hidden");
    emptyStateEl.classList.remove("hidden");
    emptyStateEl.textContent = "Enter content to generate a QR code";
    downloadBtn.disabled = true;
    copyBtn.disabled = true;
    return;
  }

  emptyStateEl.classList.add("hidden");
  canvasEl.classList.remove("hidden");
  downloadBtn.disabled = false;
  copyBtn.disabled = false;

  const size = Number(sizeEl.value);
  const showLogo = logoEnabledEl.checked;
  const url = parseHttpUrl(text);

  try {
    await QRCode.toCanvas(canvasEl, text, {
      width: size,
      margin: 2,
      errorCorrectionLevel: showLogo ? "H" : errorLevelEl.value,
      color: {
        dark: fgColorEl.value,
        light: bgColorEl.value,
      },
    });

    if (!showLogo) {
      hideLogoSpinner();
      return;
    }

    if (manualLogo && logoImage) {
      hideLogoSpinner();
      updateLogoPreview(logoImage);
      drawLogoOnCanvas(canvasEl, logoImage, Number(logoSizeEl.value));
      return;
    }

    if (url) {
      logoImage = null;
      await loadLogoForUrl(url, fetchId);
      return;
    }

    hideLogoSpinner();
  } catch (err) {
    hideLogoSpinner();
    emptyStateEl.textContent = err.message || "Could not generate QR code";
    emptyStateEl.classList.remove("hidden");
    canvasEl.classList.add("hidden");
    downloadBtn.disabled = true;
    copyBtn.disabled = true;
  }
}

function scheduleGenerate() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(generate, 150);
}

function downloadPng() {
  const link = document.createElement("a");
  link.download = "qr-code.png";
  link.href = canvasEl.toDataURL("image/png");
  link.click();
}

async function copyImage() {
  try {
    const blob = await new Promise((resolve) =>
      canvasEl.toBlob(resolve, "image/png")
    );
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob }),
    ]);
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = "Copy to clipboard";
    }, 2000);
  } catch {
    copyBtn.textContent = "Copy not supported";
    setTimeout(() => {
      copyBtn.textContent = "Copy to clipboard";
    }, 2000);
  }
}

contentEl.addEventListener("input", scheduleGenerate);

contentEl.addEventListener("paste", () => {
  setTimeout(() => {
    if (parseHttpUrl(contentEl.value)) {
      manualLogo = false;
      scheduleGenerate();
    }
  }, 0);
});

sizeEl.addEventListener("input", () => {
  sizeValueEl.textContent = `${sizeEl.value}px`;
  scheduleGenerate();
});
errorLevelEl.addEventListener("change", generate);
fgColorEl.addEventListener("input", () => {
  syncColor(fgColorEl, fgHexEl);
  scheduleGenerate();
});
bgColorEl.addEventListener("input", () => {
  syncColor(bgColorEl, bgHexEl);
  scheduleGenerate();
});
fgHexEl.addEventListener("input", () => syncHex(fgHexEl, fgColorEl));
bgHexEl.addEventListener("input", () => syncHex(bgHexEl, bgColorEl));

downloadBtn.addEventListener("click", downloadPng);
copyBtn.addEventListener("click", copyImage);

document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = btn.dataset.preset;
    contentEl.value = PRESETS[preset];

    if (preset === "url") {
      manualLogo = false;
    }

    generate();
  });
});

logoEnabledEl.addEventListener("change", () => {
  logoControlsEl.classList.toggle("disabled", !logoEnabledEl.checked);
  generate();
});

logoSizeEl.addEventListener("input", () => {
  logoSizeValueEl.textContent = `${logoSizeEl.value}%`;
  scheduleGenerate();
});

logoUploadEl.addEventListener("change", async () => {
  const file = logoUploadEl.files?.[0];
  if (!file) return;

  manualLogo = true;

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      logoImage = await loadImage(reader.result);
      updateLogoPreview(logoImage);
      generate();
    } catch {
      emptyStateEl.textContent = "Could not load logo image";
      emptyStateEl.classList.remove("hidden");
    }
  };
  reader.readAsDataURL(file);
  logoUploadEl.value = "";
});

logoResetEl.addEventListener("click", () => {
  manualLogo = false;
  logoImage = null;
  updateLogoPreview(null);
  generate();
});

generate();
