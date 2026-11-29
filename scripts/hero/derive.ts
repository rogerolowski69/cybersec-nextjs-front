/**
 * Derives web assets from assets/hero-render.png: a bloom pass, responsive AVIF
 * and WebP stills, a before/after pair and the optional looping video (ffmpeg).
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = "assets/hero-render.png";
const work = mkdtempSync(join(tmpdir(), "hero-"));
const graded = join(work, "graded.png");

// Bloom: keep the highlights, blur them, screen them back over the render.
const glow = await sharp(SOURCE).removeAlpha().linear(1.9, -250).blur(16).toBuffer();
await sharp(SOURCE)
  .removeAlpha()
  .composite([{ input: glow, blend: "screen" }])
  .png()
  .toFile(graded);

for (const width of [640, 720, 960, 1440, 1920]) {
  const resized = sharp(graded).resize({ width });
  await resized
    .clone()
    .avif({ quality: 48, effort: 7 })
    .toFile(`public/images/hero-${width}.avif`);
  await resized.clone().webp({ quality: 74 }).toFile(`public/images/hero-${width}.webp`);
}
await sharp(SOURCE)
  .resize({ width: 720 })
  .webp({ quality: 78 })
  .toFile("public/images/render-raw.webp");
await sharp(graded)
  .resize({ width: 720 })
  .webp({ quality: 78 })
  .toFile("public/images/render-graded.webp");

// A slow push in and out that ends where it starts, so the loop has no seam.
const FRAMES = 192;
const motion = [
  "scale=1920:1200",
  `zoompan=z='1+0.06*(1-cos(2*PI*on/${FRAMES}))/2':x='iw*0.37-iw/zoom*0.37':y='ih*0.49-ih/zoom*0.49':d=${FRAMES}:s=960x600:fps=24`,
  `eq=brightness='0.012*sin(2*PI*n/24)*sin(2*PI*n/64)':eval=frame`,
  "format=yuv420p",
].join(",");
const encode = (output: string, codec: string[]) =>
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-i",
      graded,
      "-vf",
      motion,
      "-frames:v",
      String(FRAMES),
      "-an",
      ...codec,
      output,
    ],
    { stdio: "inherit" },
  );
encode("public/videos/forge.webm", [
  "-c:v",
  "libvpx-vp9",
  "-b:v",
  "0",
  "-crf",
  "40",
  "-row-mt",
  "1",
]);
encode("public/videos/forge.mp4", [
  "-c:v",
  "libx264",
  "-crf",
  "28",
  "-preset",
  "slow",
  "-movflags",
  "+faststart",
]);

rmSync(work, { recursive: true });
