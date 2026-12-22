/* VektorFaceAI — Browser-side real Neural Face Detection on GitHub Pages (zero backend!).
 * Powered by MediaPipe Tasks Vision (BlazeFace Short-Range TFLite, ~220 KB) + multi-scale crop for distant photos.
 */
(function (global) {
  'use strict';

  const VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

  let filesetPromise = null;
  let visionMod = null;
  let imageDetector = null;
  let videoDetector = null;

  async function ensureFileset() {
    if (filesetPromise) return filesetPromise;
    filesetPromise = (async () => {
      visionMod = await import(VISION_CDN + '/vision_bundle.mjs');
      return await visionMod.FilesetResolver.forVisionTasks(VISION_CDN + '/wasm');
    })();
    return filesetPromise;
  }

  async function getImageDetector() {
    if (imageDetector) return imageDetector;
    const fileset = await ensureFileset();
    imageDetector = await visionMod.FaceDetector.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
      runningMode: 'IMAGE',
      minDetectionConfidence: 0.65
    });
    return imageDetector;
  }

  async function getVideoDetector() {
    if (videoDetector) return videoDetector;
    const fileset = await ensureFileset();
    videoDetector = await visionMod.FaceDetector.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
      runningMode: 'VIDEO',
      minDetectionConfidence: 0.62
    });
    return videoDetector;
  }

  function mapDets(res, w, h, ox = 0, oy = 0, sw = 1, sh = 1) {
    return (res.detections || []).map(d => {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0.9;
      return {
        x: ox + (b.originX / w) * sw,
        y: oy + (b.originY / h) * sh,
        w: (b.width / w) * sw,
        h: (b.height / h) * sh,
        score: Math.round(score * 1000) / 10
      };
    });
  }

  function dedupeBoxes(boxes) {
    const out = [];
    boxes.sort((a, b) => b.score - a.score);
    for (const b of boxes) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const dup = out.some(o => Math.abs((o.x + o.w / 2) - cx) < Math.max(o.w, b.w) * 0.55 && Math.abs((o.y + o.h / 2) - cy) < Math.max(o.h, b.h) * 0.55);
      if (!dup) out.push(b);
    }
    return out;
  }

  async function detectImage(imgEl) {
    const det = await getImageDetector();
    const iw = imgEl.naturalWidth || imgEl.width || 1;
    const ih = imgEl.naturalHeight || imgEl.height || 1;
    let boxes = mapDets(det.detect(imgEl), iw, ih);

    // If full-frame missed small/distant faces (e.g. hallway turnstile camera), scan 2 zoomed upper crops!
    if (boxes.length === 0 && iw >= 300) {
      const crops = [
        { ox: 0.15, oy: 0.05, sw: 0.45, sh: 0.65 },
        { ox: 0.42, oy: 0.05, sw: 0.45, sh: 0.65 }
      ];
      const off = document.createElement('canvas'); off.width = 320; off.height = 320;
      const octx = off.getContext('2d');
      for (const c of crops) {
        octx.clearRect(0, 0, 320, 320);
        octx.drawImage(imgEl, c.ox * iw, c.oy * ih, c.sw * iw, c.sh * ih, 0, 0, 320, 320);
        boxes = boxes.concat(mapDets(det.detect(off), 320, 320, c.ox, c.oy, c.sw, c.sh));
      }
      boxes = dedupeBoxes(boxes);
    }
    return boxes;
  }

  async function detectVideoFrame(videoEl, tsMs) {
    const det = await getVideoDetector();
    const w = videoEl.videoWidth || 1, h = videoEl.videoHeight || 1;
    return mapDets(det.detectForVideo(videoEl, tsMs), w, h);
  }

  global.VektorFaceAI = { ensureDetectors: getVideoDetector, detectImage, detectVideoFrame };
})(window);
