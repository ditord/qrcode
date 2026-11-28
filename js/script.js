// QR code generator. Runs entirely in the browser with qrcodejs (vendor/qrcodejs).
// The code updates as you type; Download saves a PNG at the chosen size with a
// white quiet-zone border, which phone cameras need to scan reliably.

const lang = document.documentElement.lang === "hy" ? "hy" : "en";

const MSG = {
  en: { empty: "Your QR code will appear here", tooLong: "That text is too long for a QR code." },
  hy: { empty: "QR կոդը կհայտնվի այստեղ", tooLong: "Տեքստը չափազանց երկար է QR կոդի համար։" },
}[lang];

const input = document.getElementById("qr-text"),
      preview = document.getElementById("qr-preview"),
      download = document.getElementById("qr-download"),
      error = document.getElementById("qr-error"),
      form = document.getElementById("qr-form");

const QUIET_ZONE = 4; // modules of white border, per the QR spec

let timer;

function selectedSize() {
  return parseInt(form.querySelector('input[name="size"]:checked').value, 10);
}

function showEmpty() {
  preview.classList.remove("has-code");
  preview.textContent = MSG.empty;
  download.setAttribute("aria-disabled", "true");
  download.removeAttribute("href");
}

function render() {
  const text = input.value.trim();
  error.textContent = "";
  if (!text) {
    showEmpty();
    return;
  }

  const size = selectedSize();
  const scratch = document.createElement("div");
  let qr;
  try {
    qr = new QRCode(scratch, {
      text,
      width: size,
      height: size,
      correctLevel: QRCode.CorrectLevel.M,
    });
  } catch {
    showEmpty();
    error.textContent = MSG.tooLong;
    return;
  }

  // Redraw onto a larger canvas with a white border.
  const source = scratch.querySelector("canvas");
  const modules = qr._oQRCode.getModuleCount();
  const margin = Math.round((size / modules) * QUIET_ZONE);
  const out = document.createElement("canvas");
  out.width = out.height = size + margin * 2;
  const ctx = out.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, margin, margin, size, size);

  preview.replaceChildren(out);
  preview.classList.add("has-code");
  download.href = out.toDataURL("image/png");
  download.download = `qrcode-${size}px.png`;
  download.removeAttribute("aria-disabled");
}

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(render, 200);
});
form.addEventListener("change", render);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  render();
});

showEmpty();
