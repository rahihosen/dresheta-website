/* Usage: node tools/set-base-url.js https://dresheta.com/
   Swaps the site address in canonical links, Open Graph tags, JSON-LD, sitemap.xml, robots.txt and 404.html.
   Run it once the custom domain is connected (and add a CNAME file), then commit. */
const fs = require('fs'), path = require('path');
const OLD = "https://rahihosen.github.io/dresheta-website/";
let NEW = process.argv[2];
if (!NEW || !/^https:\/\/[^/]+\/(.*\/)?$/.test(NEW)) { console.error('Give the new base URL ending in a slash, e.g. https://dresheta.com/'); process.exit(1); }
const root = path.join(__dirname, '..');
let n = 0;
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (f.name === '.git' || f.name === 'tools' || f.name === 'node_modules') continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) { walk(p); continue; }
    if (!/\.(html|xml|txt)$/.test(f.name)) continue;
    const s = fs.readFileSync(p, 'utf8');
    if (s.includes(OLD)) { fs.writeFileSync(p, s.split(OLD).join(NEW)); n++; }
  }
})(root);
console.log('Updated', n, 'files. Remember to change OLD in this script to', NEW, 'if you ever need to switch again.');
