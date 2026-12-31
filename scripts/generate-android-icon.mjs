import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const svgPath = resolve(root, 'favicon.svg');
const androidRes = resolve(root, 'android/app/src/main/res');
const densities = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192],
];

for (const [folder, size] of densities) {
  const outputDir = resolve(androidRes, folder);
  await mkdir(outputDir, { recursive: true });
  const png = await sharp(svgPath)
    .resize(size, size, { fit: 'contain' })
    .png()
    .toBuffer();

  await sharp(png).toFile(resolve(outputDir, 'ic_launcher.png'));
  await sharp(png).toFile(resolve(outputDir, 'ic_launcher_round.png'));
}

// Android 8+ prefers adaptive icon XML over the density PNGs.
// Supply explicit adaptive resources so the default Capacitor icon cannot win.
const adaptiveDir = resolve(androidRes, 'mipmap-anydpi-v26');
const drawableDir = resolve(androidRes, 'drawable-nodpi');
await mkdir(adaptiveDir, { recursive: true });
await mkdir(drawableDir, { recursive: true });

const foreground = await sharp(svgPath)
  .resize(432, 432, { fit: 'contain' })
  .png()
  .toBuffer();

await sharp(foreground).toFile(resolve(drawableDir, 'montra_launcher_foreground.png'));

const adaptiveIcon = (round = false) => `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/montra_launcher_background"/>
    <foreground android:drawable="@drawable/montra_launcher_foreground"/>
</adaptive-icon>
`;

await sharp({ create: { width: 1, height: 1, channels: 4, background: '#0b5a3c' } })
  .png()
  .toBuffer();

const colorsDir = resolve(androidRes, 'values');
await mkdir(colorsDir, { recursive: true });
const { writeFile } = await import('node:fs/promises');
await writeFile(resolve(colorsDir, 'montra_launcher.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="montra_launcher_background">#0b5a3c</color>
</resources>
`);

await writeFile(resolve(adaptiveDir, 'ic_launcher.xml'), adaptiveIcon());
await writeFile(resolve(adaptiveDir, 'ic_launcher_round.xml'), adaptiveIcon(true));

console.log('Montra launcher icons generated for legacy and adaptive Android launchers.');
