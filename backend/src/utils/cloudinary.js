const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const { env } = require('../config/env');

if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
  // Allow the API to boot without Cloudinary configured; upload endpoints will fail with a clear error.
  // This makes local iteration easier when only testing auth/browse flows.
  // eslint-disable-next-line no-console
  console.warn('Cloudinary env vars are not fully set; upload endpoints will not work until configured.');
}

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
});

function uploadBuffer({ buffer, folder, resourceType, publicId, mimeType }) {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    const err = new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET.');
    err.statusCode = 500;
    throw err;
  }
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        // Ensure assets are publicly deliverable unless account policy blocks it.
        // (Some Cloudinary account settings may still restrict PDF/ZIP delivery.)
        type: 'upload',
        public_id: publicId,
        overwrite: true,
        invalidate: true,
        // Avoid forcing `format` for raw uploads (PDFs). Cloudinary returns a working URL
        // when the public_id includes the extension (e.g. *.pdf).
        format: undefined,
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

function videoPreviewImageUrlFromPublicId(publicId) {
  // Cloudinary can generate a JPG preview from a video public_id.
  return cloudinary.url(`${publicId}.jpg`, { resource_type: 'video', secure: true });
}

function tryExtractCloudinaryPublicIdFromUrl(url) {
  // Works for URLs like:
  // https://res.cloudinary.com/<cloud>/raw/upload/v12345/<public_id>.pdf
  // https://res.cloudinary.com/<cloud>/video/upload/v12345/<public_id>.mp4
  if (!url || typeof url !== 'string') return null;
  const marker = '/upload/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const after = url.slice(idx + marker.length);
  // strip version prefix if present (v123/...)
  const afterNoVersion = after.replace(/^v\d+\//, '');
  // remove query string
  return afterNoVersion.split('?')[0] || null;
}

function signedPdfUrlFromPublicId(publicId, { expiresInSeconds = 60 * 10 } = {}) {
  if (!publicId) return null;
  // Cloudinary may block direct raw delivery unless "Allow delivery of PDF and ZIP files" is enabled.
  // Signed private download URLs typically work even when unsigned delivery is restricted.
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
  return cloudinary.utils.private_download_url(publicId, 'pdf', {
    resource_type: 'raw',
    type: 'upload',
    expires_at: expiresAt,
  });
}

async function destroyAssetByPublicId(publicId, { resourceType }) {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    const err = new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET.');
    err.statusCode = 500;
    throw err;
  }
  // For raw/video/image, Cloudinary uses different resource_type values.
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType, type: 'upload' });
}

module.exports = {
  cloudinary,
  uploadBuffer,
  videoPreviewImageUrlFromPublicId,
  tryExtractCloudinaryPublicIdFromUrl,
  signedPdfUrlFromPublicId,
  destroyAssetByPublicId,
};
