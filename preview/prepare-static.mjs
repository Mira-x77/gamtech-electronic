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

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function formatCFA(n) {
  return Math.round(Number(n) || 0).toLocaleString('fr-FR') + ' CFA';
}

function productSlug(p) {
  return encodeURIComponent(String(p.id));
}

function productDescription(p) {
  var hasPrice = p.price != null && p.price !== '' && Number(p.price) > 0;
  var priceTxt = hasPrice ? formatCFA(p.price) : 'Prix sur demande';
  return p.name + ' — ' + (p.cat || 'accessoire informatique') +
    ' disponible chez GamTech à Lomé. ' + priceTxt + '. Commande WhatsApp +228 90 59 70 03.';
}

function mustReplace(html, from, to) {
  if (!html.includes(from)) throw new Error('Product template marker missing: ' + from.slice(0, 70));
  return html.replace(from, to);
}

// Search engines only see a JS shell when product pages are rendered on the
// client, so each product gets real HTML (title, description, photo, price,
// schema) plus a crawlable link from the catalogue.
function writeProductPages(list, template) {
  const productDir = path.join(pub, 'product');
  fs.mkdirSync(productDir, { recursive: true });
  let count = 0;

  for (const p of list) {
    if (!p || p.hidden) continue;
    const slug = productSlug(p);
    const hasPrice = p.price != null && p.price !== '' && Number(p.price) > 0;
    const priceTxt = hasPrice ? formatCFA(p.price) : 'Prix sur demande';
    const hasPhoto = !!(p.img && !p.listOnly);
    const url = SITE + '/product/' + slug;
    const img = hasPhoto ? SITE + p.img : SITE + '/og-cover.jpg';
    const desc = productDescription(p);
    const hasWas = hasPrice && p.was != null && Number(p.was) > Number(p.price);

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      sku: String(p.id),
      category: p.cat || undefined,
      description: desc,
      image: [img],
      url: url,
      brand: { '@type': 'Brand', name: p.sub || 'GamTech' },
    };
    if (hasPrice) {
      schema.offers = {
        '@type': 'Offer',
        url: url,
        priceCurrency: 'XOF',
        price: Number(p.price),
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'GamTech' },
      };
    }
    const jsonLd = JSON.stringify(schema).replace(/</g, '\\u003c');
    const title = p.name + ' – GamTech Lomé';
    const head = `  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="product">
  <meta property="og:site_name" content="GamTech">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(img)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${esc(img)}">
  <script type="application/ld+json" id="pd-schema">${jsonLd}</script>`;

    const imgHtml = hasPhoto
      ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="eager" decoding="async">`
      : '<svg class="gs-ph-ico" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m21 15-5-5L5 20"/></svg>'
        + '<span class="gs-ph-txt">Photo à venir</span>';
    const rows = [];
    if (p.sub) rows.push(['Marque / Sous-catégorie', p.sub]);
    if (p.cat) rows.push(['Catégorie', p.cat]);
    if (p.also) rows.push([' Aussi connu sous', p.also]);
    rows.push(['Prix', priceTxt]);
    const specsHtml = rows.map((r) => '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('');
    const wasHtml = hasWas ? `<span class="pd-was" id="pd-was">${esc(formatCFA(p.was))}</span>` : '<span class="pd-was" id="pd-was" hidden></span>';

    let html = template;
    html = mustReplace(html, '  <title>GamTech – Produit</title>', head);
    html = mustReplace(html, '<main class="pd-page" id="pd-page" hidden>', '<main class="pd-page" id="pd-page">');
    html = mustReplace(html, '<a href="/#shop-all" id="pd-crumb-cat">Boutique</a>', `<a href="/#shop-all" id="pd-crumb-cat">${esc(p.cat || 'Boutique')}</a>`);
    html = mustReplace(html, '<span id="pd-crumb-here" aria-current="page"></span>', `<span id="pd-crumb-here" aria-current="page">${esc(p.name)}</span>`);
    html = mustReplace(
      html,
      '<div class="pd-img-main" id="pd-img-wrap"></div>',
      `<div class="pd-img-main${hasPhoto ? '' : ' pd-img-empty'}" id="pd-img-wrap">${imgHtml}</div>`
    );
    html = mustReplace(html, '<p class="pd-brand" id="pd-brand"></p>', `<p class="pd-brand" id="pd-brand">${esc(p.sub || p.cat || 'GamTech')}</p>`);
    html = mustReplace(html, '<h1 class="pd-title" id="pd-title"></h1>', `<h1 class="pd-title" id="pd-title">${esc(p.name)}</h1>`);
    html = mustReplace(html, '<p class="pd-sub" id="pd-sub"></p>', `<p class="pd-sub" id="pd-sub">${esc(p.cat || '')}</p>`);
    html = mustReplace(html, '<span class="pd-price" id="pd-price"></span>', `<span class="pd-price" id="pd-price">${esc(priceTxt)}</span>`);
    html = mustReplace(html, '<span class="pd-was" id="pd-was"></span>', wasHtml);
    if (hasPrice) {
      html = mustReplace(
        html,
        '<p class="pd-ask" id="pd-ask" hidden>Demandez le prix au magasin — commande via WhatsApp.</p>',
        '<p class="pd-ask" id="pd-ask" hidden>Demandez le prix au magasin — commande via WhatsApp.</p>'
      );
    } else {
      html = mustReplace(
        html,
        '<p class="pd-ask" id="pd-ask" hidden>Demandez le prix au magasin — commande via WhatsApp.</p>',
        '<p class="pd-ask" id="pd-ask">Demandez le prix au magasin — commande via WhatsApp.</p>'
      );
    }
    html = mustReplace(html, '<button type="button" class="pd-add" id="pd-add-btn"></button>', '<button type="button" class="pd-add" id="pd-add-btn">Ajouter au panier</button>');
    html = mustReplace(html, '<dl class="pd-specs" id="pd-specs"></dl>', `<dl class="pd-specs" id="pd-specs">${specsHtml}</dl>`);
    html = mustReplace(
      html,
      '<p class="pd-id" id="pd-id"></p>',
      `<p class="pd-id" id="pd-id">Ref. ${esc(p.id)}</p>\n        <p class="pd-more"><a href="/catalogue">Voir tout le catalogue GamTech</a></p>`
    );

    fs.writeFileSync(path.join(productDir, slug + '.html'), html);
    count++;
  }
  return count;
}

function writeCatalogue(list) {
  const groups = new Map();
  for (const p of list) {
    if (!p || p.hidden) continue;
    const cat = p.cat || 'Autres';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(p);
  }
  const cats = [...groups.keys()].sort((a, b) => a.localeCompare(b, 'fr'));
  const sections = cats.map((cat) => {
    const items = groups.get(cat).sort((a, b) => String(a.name).localeCompare(String(b.name), 'fr'));
    return `<section id="cat-${esc(cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">
  <h2>${esc(cat)} <span>${items.length}</span></h2>
  <ul>
    ${items.map((p) => {
      const hasPrice = p.price != null && p.price !== '' && Number(p.price) > 0;
      const price = hasPrice ? formatCFA(p.price) : 'Prix sur demande';
      return `<li><a href="/product/${productSlug(p)}">${esc(p.name)}</a><span>${esc(price)}</span></li>`;
    }).join('\n    ')}
  </ul>
</section>`;
  }).join('\n');
  const title = 'Tous les produits – GamTech Lomé';
  const desc = "Catalogue complet GamTech à Lomé : souris, claviers, batteries, chargeurs, stockage, réseau et accessoires PC. Prix en CFA, commande WhatsApp.";
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="index,follow">
  <meta name="theme-color" content="#0c0c0e">
  <link rel="canonical" href="${SITE}/catalogue">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="manifest" href="/manifest.webmanifest">
  <style>
    :root{color-scheme:dark}
    *{box-sizing:border-box}
    body{margin:0;background:#0c0c0e;color:#e4e4e7;font-family:Poppins,system-ui,Arial,sans-serif;line-height:1.5}
    .wrap{max-width:980px;margin:0 auto;padding:28px 18px 60px}
    header a.home{color:#c4b5fd;text-decoration:none;font-weight:600}
    h1{font-size:clamp(24px,4vw,36px);margin:18px 0 8px}
    header p{color:#a1a1aa;margin:0 0 22px}
    nav.toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px}
    nav.toc a{background:#18181b;border:1px solid #27272a;border-radius:999px;padding:6px 12px;color:#e4e4e7;text-decoration:none;font-size:13px}
    section{margin:0 0 28px}
    h2{font-size:18px;border-bottom:1px solid #27272a;padding-bottom:8px;margin:0 0 6px}
    h2 span{color:#71717a;font-weight:500;font-size:14px}
    ul{list-style:none;margin:0;padding:0}
    li{display:flex;justify-content:space-between;gap:14px;padding:9px 0;border-bottom:1px solid #18181b;font-size:14px}
    li a{color:#e4e4e7;text-decoration:none}
    li a:hover{color:#c4b5fd}
    li span{color:#a78bfa;white-space:nowrap}
    footer{margin-top:36px;color:#71717a;font-size:13px}
    footer a{color:#c4b5fd}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <a class="home" href="/">← GamTech Lomé</a>
      <h1>${esc(title)}</h1>
      <p>${esc(desc)}</p>
    </header>
    <nav class="toc" aria-label="Catégories">
      ${cats.map((cat) => `<a href="#cat-${esc(cat.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}">${esc(cat)}</a>`).join('\n      ')}
    </nav>
    ${sections}
    <footer>GamTech · Lomé, Togo · WhatsApp <a href="https://wa.me/22890597003">+228 90 59 70 03</a> · <a href="/">Retour à la boutique</a></footer>
  </div>
</body>
</html>
`;
  fs.writeFileSync(path.join(pub, 'catalogue.html'), html);
  return cats.length;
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
      'Disallow: /order',
      'Disallow: /overrides.json',
      '',
      'Sitemap: ' + SITE + '/sitemap.xml',
      '',
    ].join('\n')
  );

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `<url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    `<url><loc>${SITE}/catalogue</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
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
  const productTemplate = fs.readFileSync(productFile, 'utf8');
  const pageCount = writeProductPages(list, productTemplate);
  const catCount = writeCatalogue(list);
  console.log('Prepared SEO assets:', list.length, 'sitemap entries,', pageCount, 'static product pages,', catCount, 'catalogue sections');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
