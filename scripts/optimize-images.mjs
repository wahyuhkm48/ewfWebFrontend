import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = "public/images";
const files = [
  path.join(root, "hero-magang.png"),
  ...(await Promise.all(
    ["galeri", "magang"].map(async (dir) =>
      (await readdir(path.join(root, dir)))
        .filter((f) => f.endsWith(".png"))
        .map((f) => path.join(root, dir, f)),
    ),
  )).flat(),
];

for (const file of files) {
  await sharp(file)
    .rotate() // ikuti orientasi EXIF
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(file.replace(/\.png$/, ".webp"));
}