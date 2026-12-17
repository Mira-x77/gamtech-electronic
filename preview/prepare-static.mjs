import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'preview/public');
const imgSrc = path.join(root, 'wp-content/uploads/product-images');
const assets = path.join(root, 'wp-content/themes/woodmart-child/assets');
const catalogFile = path.join(root, 'preview/catalog-data.js');
const SITE = 'https://gamtech.store';

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a78bfa"/>
      <stop offset="0.55" stop-color="#7c3aed"/>
      <stop offset="1" stop-color="#4c1d95"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="116" fill="url(#g)"/>
  <circle cx="256" cy="256" r="156" fill="#ffffff" fill-opacity="0.10"/>
  <path d="M136 136 L277 476 L328 328 L476 277 Z" fill="#ffffff"/>
</svg>`;

const OG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0a0c" stop-opacity="0.08"/>
      <stop offset="0.45" stop-color="#0a0a0c" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#0a0a0c" stop-opacity="0.95"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#fade)"/>
  <rect x="64" y="62" width="372" height="48" rx="24" fill="#7c3aed"/>
  <text x="90" y="94" font-family="Poppins, Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#ffffff">MAGASIN INFORMATIQUE</text>
  <text x="62" y="468" font-family="Poppins, Arial, Helvetica, sans-serif" font-size="86" font-weight="800" letter-spacing="1" fill="#ffffff">GAM-TECH</text>
  <text x="66" y="520" font-family="Poppins, Arial, Helvetica, sans-serif" font-size="30" font-weight="500" fill="#c4b5fd">Souris · Claviers · Batteries · Stockage · Réseau</text>
  <text x="66" y="568" font-family="Poppins, Arial, Helvetica, sans-serif" font-size="24" font-weight="500" fill="#e4e4e7">Lomé, Togo · WhatsApp +228 90 59 70 03</text>
  <rect x="0" y="624" width="1200" height="6" fill="#7c3aed"/>
</svg>`;

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

async function writeWebImage(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const ext = path.extname(from).toLowerCase();
  const img = sharp(from, { failOn: 'none' }).rotate().resize(1000, 1000, {
    fit: 'inside',
    withoutEnlargement: true,
  });
  if (ext === '.png') {
    await img.png({ compressionLevel: 9, palette: true }).toFile(to);
  } else if (ext === '.webp') {
    await img.webp({ quality: 76 }).toFile(to);
  } else if (ext === '.gif') {
    copyFile(from, to);
  } else {
    await img.jpeg({ quality: 76, mozjpeg: true }).toFile(to);
  }
}

function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

// Favicons, social cover, robots and sitemap. Google picks the favicon and
// snippet from these, so they are rebuilt with every deploy.
async function writeSeo(list) {
  fs.writeFileSync(path.join(pub, 'favicon.svg'), ICON_SVG);
  const iconBuf = Buffer.from(ICON_SVG);
  const rendered = {};
  for (const size of [32, 48, 96, 180, 192, 512]) {
    const png = await sharp(iconBuf, { density: 384 }).resize(size, size).png().toBuffer();
    rendered[size] = png;
    fs.writeFileSync(
      path.join(pub, size === 180 ? 'apple-touch-icon.png' : `favicon-${size}.png`),
      png
    );
  }
  fs.writeFileSync(path.join(pub, 'favicon.ico'), pngToIco(rendered[48], 48));

  const storefront = path.join(assets, 'images/storefront.jpg');
  if (fs.existsSync(storefront)) {
    const base = await sharp(storefront, { failOn: 'none' })
      .resize(1200, 630, { fit: 'cover', position: 'centre' })
      .toBuffer();
    await sharp(base)
      .composite([{ input: Buffer.from(OG_SVG) }])
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(path.join(pub, 'og-cover.jpg'));
  }

  fs.writeFileSync(
    path.join(pub, 'manifest.webmanifest'),
    JSON.stringify({
      name: 'GamTech',
      short_name: 'GamTech',
      description: "Magasin d'électronique et d'informatique à Lomé",
      start_url: '/',
      display: 'standalone',
      background_color: '#0c0c0e',
      theme_color: '#0c0c0e',
      icons: [
        { src: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/favicon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    }, null, 2)
  );

  fs.writeFileSync(
    path.join(pub, 'robots.txt'),
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin01',
      'Disallow: /admin.html',
      'Disallow: /order.html',
      'Disallow: /overrides.json',
      '',
      'Sitemap: ' + SITE + '/sitemap.xml',
      '',
    ].join('\n')
  );

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `<url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
  ];
  for (const p of list) {
    if (!p || p.hidden) continue;
    urls.push(
      `<url><loc>${SITE}/product/${encodeURIComponent(p.id)}</loc><lastmod>${today}</lastmod><priority>${p.img && !p.listOnly ? '0.8' : '0.5'}</priority></url>`
    );
  }
  fs.writeFileSync(
    path.join(pub, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.join('\n') +
      '\n</urlset>\n'
  );
}

async function main() {
  fs.rmSync(pub, { recursive: true, force: true });
  fs.mkdirSync(pub, { recursive: true });

  copyFile(path.join(assets, 'gamtech-unified.css'), path.join(pub, 'gamtech-unified.css'));
  copyFile(path.join(assets, 'gamtech-unified.js'), path.join(pub, 'gamtech-unified.js'));
  copyFile(catalogFile, path.join(pub, 'catalog-data.js'));
  copyFile(path.join(root, 'preview/catalog.js'), path.join(pub, 'catalog.js'));

  // Product detail page (click a card image or name to open one).
  const productFile = path.join(root, 'preview/product.html');
  if (fs.existsSync(productFile)) copyFile(productFile, path.join(pub, 'product.html'));
  const productJs = path.join(root, 'preview/product.js');
  if (fs.existsSync(productJs)) copyFile(productJs, path.join(pub, 'product.js'));
  const productCss = path.join(root, 'preview/product.css');
  if (fs.existsSync(productCss)) copyFile(productCss, path.join(pub, 'product.css'));

  // Plain (non-module) scripts and styles referenced by the HTML pages. Vite
  // leaves these untouched in the build, so they must live in public/ or the
  // deployed site would 404 on the cart, order and admin pages.
  for (const file of ['i18n.js', 'order.js', 'order.css', 'admin.js', 'admin.css', 'product.js', 'product.css']) {
    const from = path.join(root, 'preview', file);
    if (fs.existsSync(from)) copyFile(from, path.join(pub, file));
  }

  // The static admin reads the live overrides so it can merge edits before
  // committing them back to GitHub.
  const overridesFile = path.join(root, 'preview/data/overrides.json');
  if (fs.existsSync(overridesFile)) copyFile(overridesFile, path.join(pub, 'overrides.json'));

  const catalog = fs.readFileSync(catalogFile, 'utf8');
  const imgs = new Set();
  for (const m of catalog.matchAll(/"img":\s*"\/product-images\/([^"]+)"/g)) {
    imgs.add(decodeURIComponent(m[1]));
  }

  const heroFile = path.join(root, 'preview/data/hero.json');
  if (fs.existsSync(heroFile)) {
    copyFile(heroFile, path.join(pub, 'hero.json'));
    const hero = JSON.parse(fs.readFileSync(heroFile, 'utf8'));
    for (const slide of hero.slides || []) {
      const m = String(slide.img || '').match(/^\/product-images\/(.+)$/);
      if (m) imgs.add(decodeURIComponent(m[1]));
    }
  }

  const storefront = path.join(assets, 'images/storefront.jpg');
  if (fs.existsSync(storefront)) {
    await writeWebImage(storefront, path.join(pub, 'images/storefront.jpg'));
  }

  let copied = 0;
  for (const rel of imgs) {
    const from = path.join(imgSrc, rel);
    if (!fs.existsSync(from)) {
      console.warn('Missing product image', rel);
      continue;
    }
    await writeWebImage(from, path.join(pub, 'product-images', rel));
    copied++;
  }

  console.log('Prepared static public folder:', copied, 'product images');

  const catalogText = fs.readFileSync(catalogFile, 'utf8');
  const list = JSON.parse(catalogText.slice(catalogText.indexOf('['), catalogText.lastIndexOf(']') + 1));
  await writeSeo(list);
  console.log('Prepared SEO assets:', list.length, 'sitemap entries');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
