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

console.log('Montra launcher icons generated from favicon.svg for all Android densities.');
