/* VektorFaceAI — Fast lazy browser-side Neural Face Detection on GitHub Pages (zero backend!).
 * Powered by MediaPipe Tasks Vision (BlazeFace Short-Range TFLite, ~220 KB).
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
      minDetectionConfidence: 0.45
    });
    return imageDetector;
  }

  async function getVideoDetector() {
    if (videoDetector) return videoDetector;
    const fileset = await ensureFileset();
    videoDetector = await visionMod.FaceDetector.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
      runningMode: 'VIDEO',
      minDetectionConfidence: 0.45
    });
    return videoDetector;
  }

  async function detectImage(imgEl) {
    const det = await getImageDetector();
    const res = det.detect(imgEl);
    const w = imgEl.naturalWidth || imgEl.width || 1;
    const h = imgEl.naturalHeight || imgEl.height || 1;
    return (res.detections || []).map(d => {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0.9;
      return { x: b.originX / w, y: b.originY / h, w: b.width / w, h: b.height / h, score: Math.round(score * 1000) / 10 };
    });
  }

  async function detectVideoFrame(videoEl, tsMs) {
    const det = await getVideoDetector();
    const res = det.detectForVideo(videoEl, tsMs);
    const w = videoEl.videoWidth || 1;
    const h = videoEl.videoHeight || 1;
    return (res.detections || []).map(d => {
      const b = d.boundingBox;
      const score = d.categories && d.categories[0] ? d.categories[0].score : 0.9;
      return { x: b.originX / w, y: b.originY / h, w: b.width / w, h: b.height / h, score: Math.round(score * 1000) / 10 };
    });
  }

  global.VektorFaceAI = { ensureDetectors: getVideoDetector, detectImage, detectVideoFrame };
})(window);
