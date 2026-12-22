/* VektorFaceAI — 100% browser-side real Neural Face Detection on GitHub Pages (zero backend server!).
 * Powered by MediaPipe Tasks Vision (BlazeFace Short-Range TFLite, ~220 KB).
 * Works on static photos, student-uploaded photos, and live laptop/phone webcam!
 */
(function (global) {
  'use strict';

  const VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

  let imageDetector = null;
  let videoDetector = null;
  let loadPromise = null;
  let visionMod = null;

  async function loadVision() {
    if (visionMod) return visionMod;
    visionMod = await import(VISION_CDN + '/vision_bundle.mjs');
    return visionMod;
  }

  async function ensureDetectors() {
    if (imageDetector && videoDetector) return { imageDetector, videoDetector };
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const mod = await loadVision();
      const fileset = await mod.FilesetResolver.forVisionTasks(VISION_CDN + '/wasm');
      imageDetector = await mod.FaceDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.45
      });
      videoDetector = await mod.FaceDetector.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.45
      });
      return { imageDetector, videoDetector };
    })();
    return loadPromise;
  }

  async function detectImage(imgEl) {
    const { imageDetector: det } = await ensureDetectors();
    const res = det.detect(imgEl);
    const w = imgEl.naturalWidth || imgEl.width || 1;
    const h = imgEl.naturalHeight || imgEl.height || 1;
    return (res.detections || []).map(d => {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0.9;
      return {
        x: b.originX / w, y: b.originY / h,
        w: b.width / w, h: b.height / h,
        score: Math.round(score * 1000) / 10
      };
    });
  }

  async function detectVideoFrame(videoEl, tsMs) {
    const { videoDetector: det } = await ensureDetectors();
    const res = det.detectForVideo(videoEl, tsMs);
    const w = videoEl.videoWidth || 1;
    const h = videoEl.videoHeight || 1;
    return (res.detections || []).map(d => {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0.9;
      return {
        x: b.originX / w, y: b.originY / h,
        w: b.width / w, h: b.height / h,
        score: Math.round(score * 1000) / 10
      };
    });
  }

  global.VektorFaceAI = { ensureDetectors, detectImage, detectVideoFrame };
})(window);
