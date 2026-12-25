// Headless browser surface for baking the procedural Three.js models.
// The models only need document.createElement('canvas') + a 2D context,
// CanvasTexture, and FileReader (used internally by GLTFExporter).
import { createCanvas, GlobalFonts, ImageData } from '@napi-rs/canvas';

if (!GlobalFonts.has('Noto Sans CJK SC')) {
  const candidates = [
    '/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
  ];
  for (const file of candidates) {
    try {
      GlobalFonts.registerFromPath(file, 'Noto Sans CJK SC');
      break;
    } catch {
      /* try next */
    }
  }
}

if (typeof globalThis.ImageData === 'undefined') globalThis.ImageData = ImageData;
globalThis.window = globalThis;
globalThis.self = globalThis;

function makeCanvas(width = 1, height = 1) {
  const canvas = createCanvas(width, height);
  // @napi-rs/canvas exposes a `data()` method on CanvasElement. GLTFExporter
  // probes `image.data !== undefined` to detect DataTexture, so hide it to make
  // CanvasTexture follow the regular drawImage -> toBlob path.
  Object.defineProperty(canvas, 'data', { value: undefined, configurable: true });
  return canvas;
}

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') return makeCanvas(1, 1);
    return { style: {}, setAttribute() {}, appendChild() {} };
  },
  createElementNS(_ns, tag) {
    return this.createElement(tag);
  },
  addEventListener() {},
  removeEventListener() {},
};

// GLTFExporter.processBufferViewImage uses FileReader.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(buffer).toString('base64')}`;
        this.onloadend?.({ target: this });
        this.onload?.({ target: this });
      });
    }
  };
}

export { makeCanvas };
