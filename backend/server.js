
const express = require('express');
const multer = require('multer');
const AdmZip = require('adm-zip');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const upload = multer({ dest: '/tmp/uploads/', limits: { fileSize: 50 * 1024 * 1024 } });
app.use(cors());
app.use(express.json());
app.use('/tmp', express.static('/tmp'));
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/api/build', upload.single('site'), async (req, res) => {
  try {
    const appName = (req.body.appName || 'Mon App').substring(0,30);
    const packageId = req.body.packageId || 'com.example.app';
    const color = req.body.color || '#6366f1';

    if (!req.file) return res.status(400).json({ error: 'Aucun ZIP reçu' });

    const id = uuidv4();
    const workDir = `/tmp/build-${id}`;
    const siteDir = path.join(workDir, 'site');
    fs.mkdirSync(siteDir, { recursive: true });

    new AdmZip(req.file.path).extractAllTo(siteDir, true);

    const manifest = {
      name: appName,
      short_name: appName,
      start_url: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: color,
      icons: [{ src: "icon.png", sizes: "512x512", type: "image/png" }]
    };
    fs.writeFileSync(path.join(siteDir, 'manifest.json'), JSON.stringify(manifest));
    fs.copyFileSync(path.join(__dirname, 'icon.png'), path.join(siteDir, 'icon.png'));

    const androidDir = path.join(workDir, 'android');
    const manifestUrl = `http://localhost:${PORT}/tmp/build-${id}/site/manifest.json`;

    console.log('→ Bubblewrap init');
    execSync(`npx @bubblewrap/cli init --manifest=${manifestUrl} --directory=${androidDir} --packageId=${packageId} --name="${appName}" --launcherName="${appName}" --themeColor="${color}" --startUrl="/"`, { stdio: 'inherit' });

    console.log('→ Build APK');
    execSync(`cd ${androidDir} && npx @bubblewrap/cli build`, { stdio: 'inherit' });

    const apkPath = path.join(androidDir, 'app-release-signed.apk');
    if (!fs.existsSync(apkPath)) throw new Error('Build échoué');

    res.download(apkPath, `${appName.replace(/\s+/g,'_')}.apk`, () => {
      execSync(`rm -rf ${workDir} ${req.file.path}`);
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`✅ http://localhost:${PORT}`));
