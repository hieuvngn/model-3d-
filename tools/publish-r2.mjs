import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { REPO_DIR } from './lib/models.mjs';

const dryRun = process.argv.includes('--dry-run');
const required = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET'];
const missing = required.filter((key) => !process.env[key]);
if (!dryRun && missing.length) {
  console.error(`Missing env: ${missing.join(', ')}`);
  process.exit(1);
}

const bucket = process.env.R2_BUCKET || 'wenji-assets';
const prefix = (process.env.R2_PREFIX || 'wenji').replace(/^\/+|\/+$/g, '');
const publicBase = (process.env.ASSET_PUBLIC_BASE_URL || 'https://cdn.example.com/wenji').replace(/\/+$/, '');
const endpoint = process.env.R2_ENDPOINT || (process.env.R2_ACCOUNT_ID ? `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : undefined);

const client = dryRun
  ? null
  : new S3Client({
      region: 'auto',
      endpoint,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });

const manifestPath = path.join(REPO_DIR, 'assets/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.baseUrl = publicBase;

const uploads = [];
const cdnRoot = path.join(REPO_DIR, 'assets/cdn');
for (const [id, asset] of Object.entries(manifest.assets)) {
  const file = path.join(cdnRoot, asset.url);
  if (!fs.existsSync(file)) {
    console.error(`Missing built asset for ${id}: ${file}`);
    process.exit(1);
  }
  const body = fs.readFileSync(file);
  const sha256 = crypto.createHash('sha256').update(body).digest('hex');
  if (sha256 !== asset.sha256) {
    console.error(`Hash mismatch for ${id}: manifest ${asset.sha256}, file ${sha256}`);
    process.exit(1);
  }
  uploads.push({
    key: `${prefix}/${asset.url}`,
    body,
    contentType: 'model/gltf-binary',
    cacheControl: 'public, max-age=31536000, immutable',
    metadata: { sha256, asset: id },
  });
}
const manifestBody = Buffer.from(JSON.stringify(manifest, null, 2));
uploads.push({
  key: `${prefix}/manifests/${manifest.version}.json`,
  body: manifestBody,
  contentType: 'application/json; charset=utf-8',
  cacheControl: 'public, max-age=31536000, immutable',
  metadata: { version: manifest.version },
});
uploads.push({
  key: `${prefix}/manifest.json`,
  body: manifestBody,
  contentType: 'application/json; charset=utf-8',
  cacheControl: 'public, max-age=60, must-revalidate',
  metadata: { version: manifest.version },
});

for (const item of uploads) {
  console.log(`${dryRun ? '[dry-run] ' : ''}PUT s3://${bucket}/${item.key}  ${item.body.length}B  ${item.cacheControl}`);
  if (dryRun) continue;
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: item.key,
      Body: item.body,
      ContentType: item.contentType,
      CacheControl: item.cacheControl,
      Metadata: item.metadata,
    }),
  );
}
console.log(`\n${dryRun ? 'Would upload' : 'Uploaded'} ${uploads.length} objects; manifest baseUrl=${publicBase}`);
