import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const androidRes = resolve(root, 'android/app/src/main/res');

// Reproduction of the exact supplied Montra mark: green rounded square
// with two light horizontal bars. Keep the original 144:133 proportions.
const iconSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 133">
  <rect width="144" height="133" rx="21" fill="#249c69"/>
  <path d="M16 42h112v14H16zM16 80h112v14H16z" fill="#eef2ef"/>
</svg>`);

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
  const png = await sharp(iconSvg)
    .resize(size, size, { fit: 'contain' })
    .png()
    .toBuffer();

  await sharp(png).toFile(resolve(outputDir, 'ic_launcher.png'));
  await sharp(png).toFile(resolve(outputDir, 'ic_launcher_round.png'));
}

const adaptiveDir = resolve(androidRes, 'mipmap-anydpi-v26');
const drawableDir = resolve(androidRes, 'drawable-nodpi');
const colorsDir = resolve(androidRes, 'values');
await mkdir(adaptiveDir, { recursive: true });
await mkdir(drawableDir, { recursive: true });
await mkdir(colorsDir, { recursive: true });

const foreground = await sharp(iconSvg)
  .resize(432, 432, { fit: 'contain' })
  .png()
  .toBuffer();

await sharp(foreground).toFile(resolve(drawableDir, 'montra_launcher_foreground.png'));

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/montra_launcher_background"/>
    <foreground android:drawable="@drawable/montra_launcher_foreground"/>
</adaptive-icon>
`;

await writeFile(resolve(colorsDir, 'montra_launcher.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="montra_launcher_background">#249c69</color>
</resources>
`);

await writeFile(resolve(adaptiveDir, 'ic_launcher.xml'), adaptiveIcon);
await writeFile(resolve(adaptiveDir, 'ic_launcher_round.xml'), adaptiveIcon);

console.log('Montra launcher icons generated from the supplied icon.');
