/* Copy static assets (css, js, images, and root static files) into dist so HTML links keep working.
   This avoids rewriting HTML to .min assets.
*/
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

async function ensureDir(p) {
  await fsp.mkdir(p, { recursive: true });
}

async function copyRecursive(src, dest) {
  try {
    const stat = await fsp.stat(src);
    if (stat.isDirectory()) {
      await ensureDir(dest);
      const entries = await fsp.readdir(src);
      for (const entry of entries) {
        await copyRecursive(path.join(src, entry), path.join(dest, entry));
      }
    } else if (stat.isFile()) {
      await ensureDir(path.dirname(dest));
      await fsp.copyFile(src, dest);
    }
  } catch (err) {
    // Ignore missing source directories (e.g., images might not exist)
    if (err.code !== 'ENOENT') throw err;
  }
}

(async () => {
  const projectRoot = process.cwd();
  const dist = path.join(projectRoot, 'dist');

  // Ensure dist exists
  await ensureDir(dist);

  // Copy folders
  await copyRecursive(path.join(projectRoot, 'css'), path.join(dist, 'css'));
  await copyRecursive(path.join(projectRoot, 'js'), path.join(dist, 'js'));
  await copyRecursive(path.join(projectRoot, 'images'), path.join(dist, 'images'));
  await copyRecursive(path.join(projectRoot, 'data'), path.join(dist, 'data'));

  // Copy root static files
  const rootFiles = ['robots.txt', 'sitemap.xml', 'site.webmanifest'];
  for (const file of rootFiles) {
    await copyRecursive(path.join(projectRoot, file), path.join(dist, file));
  }

  // Optional: Copy any fonts directory if exists
  await copyRecursive(path.join(projectRoot, 'fonts'), path.join(dist, 'fonts'));

  console.log('[build-assets] Copied assets into dist/');
})().catch(err => {
  console.error('[build-assets] Error:', err);
  process.exit(1);
});

