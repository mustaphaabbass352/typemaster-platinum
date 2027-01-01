// Copies the app into site/play so visitors can try it in the browser. Vercel runs this on every deploy.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), app = path.join(root, 'app'), play = path.join(root, 'site', 'play');
const desktopOnly = new Set(['main.js', 'package.json']);
fs.cpSync(app, play, { recursive: true, force: true, filter: src => !(path.dirname(src) === app && desktopOnly.has(path.basename(src))) });
const page = path.join(play, 'index.html');
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<title>TypeMaster Platinum</title>', '<title>TypeMaster Platinum in your browser</title>\n<link rel="icon" href="img/icon.png">'));
fs.copyFileSync(path.join(app, 'img', 'icon.png'), path.join(root, 'site', 'img', 'icon.png'));
fs.copyFileSync(path.join(app, 'img', 'mia-happy.jpg'), path.join(root, 'site', 'img', 'mia-happy.jpg'));
console.log('site/play is ready');
