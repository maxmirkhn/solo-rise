// Share card: draws today's progress as a picture (1080 × 1350, fits Instagram, WhatsApp status and X)
// and shares it. Loaded only when someone opens "Share", so it doesn't slow down the app.
//
//   Website: the phone's share sheet (navigator.share) if it can share images, otherwise "Download".
//   Android app: saves the picture in the app's cache folder and opens Android's share sheet.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Capacitor } from "@capacitor/core";
import { Bloom } from "../components/Bloom";

export type CardInfo = {
  streak: number;
  minutes: number; // focused today
  done: number; // tasks done today
  total: number; // tasks planned today
  week: { label: string; hit: boolean; rest: boolean }[]; // last 7 days, oldest first
};

const W = 1080,
  H = 1350,
  INK = "#203f31",
  DIM = "#4d6658",
  GREEN = "#408061",
  BLUE = "#2f5d46";
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';

// The website address printed on the card and in the message
export const siteUrl = () =>
  (Capacitor.isNativePlatform() ? import.meta.env.VITE_API_URL : window.location.origin) || window.location.origin;

export const headline = (c: CardInfo) => (c.streak > 0 ? c.streak + "-day streak" : "I started today");

export function message(c: CardInfo) {
  const focus = c.minutes > 0 ? `I focused ${c.minutes} minutes today` : "I planned my day";
  const streak = c.streak > 1 ? ` and I'm on a ${c.streak}-day streak` : "";
  return `${focus}${streak} with Solo Rise. Confused? Just do the next 15 minutes. Try it: ${siteUrl()}`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// The same flower as the timer, fully open
async function flower() {
  const svg = renderToStaticMarkup(createElement(Bloom, { progress: 1 })).replace(
    "<svg",
    '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440"',
  );
  return loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// Shrink the font until the text fits the width
function fitText(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, max: number) {
  while (size > 24) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    if (ctx.measureText(text).width <= max) break;
    size -= 4;
  }
}

export async function drawCard(c: CardInfo): Promise<Blob> {
  // Wait for Inter so the card doesn't fall back to another font
  await Promise.all([800, 700, 600].map((w) => document.fonts.load(`${w} 40px Inter`))).catch(() => {});
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background: soft green, like the timer card
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#eef5ec");
  bg.addColorStop(1, "#f6f3ea");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Logo: blue square with two chevrons + "Solo Rise"
  ctx.save();
  ctx.translate(80, 80);
  ctx.fillStyle = BLUE;
  roundRect(ctx, 0, 0, 76, 76, 20);
  ctx.fill();
  ctx.translate(14, 14);
  ctx.scale(2, 2);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("m17 11-5-5-5 5M17 18l-5-5-5 5"));
  ctx.restore();
  ctx.fillStyle = "#1e2a23";
  ctx.font = `800 46px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Solo Rise", 176, 120);

  // Flower
  ctx.drawImage(await flower(), (W - 440) / 2, 210, 440, 440);

  // Headline: "5-day streak" with a flame
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;
  const title = headline(c);
  fitText(ctx, title, 800, 120, W - 280);
  const titleWidth = ctx.measureText(title).width;
  if (c.streak > 0) {
    // Text is centred 40px to the right; the flame (≈82px wide) sits just before it
    const fx = W / 2 + 40 - titleWidth / 2 - 100;
    ctx.save();
    ctx.translate(fx, 712);
    ctx.scale(3.4, 3.4);
    ctx.fillStyle = "#ff9636";
    ctx.strokeStyle = "#f37924";
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    const flame = new Path2D(
      "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z",
    );
    ctx.fill(flame);
    ctx.stroke(flame);
    ctx.restore();
    ctx.fillText(title, W / 2 + 40, 800);
  } else ctx.fillText(title, W / 2, 800);

  // Today in numbers
  const parts = [
    c.minutes > 0 ? c.minutes + " min focused today" : "",
    c.total > 0 ? c.done + " of " + c.total + (c.total === 1 ? " task done" : " tasks done") : "",
  ].filter(Boolean);
  ctx.fillStyle = DIM;
  fitText(ctx, parts.join("  ·  ") || "One task. One round. Every day.", 600, 44, W - 160);
  ctx.fillText(parts.join("  ·  ") || "One task. One round. Every day.", W / 2, 880);

  // Last 7 days: green = streak day, grey dashed = Sunday rest
  const size = 96,
    gap = 26,
    left = (W - (7 * size + 6 * gap)) / 2,
    top = 950;
  c.week.forEach((d, i) => {
    const x = left + i * (size + gap) + size / 2;
    ctx.beginPath();
    ctx.arc(x, top + size / 2, size / 2 - 3, 0, Math.PI * 2);
    ctx.setLineDash(d.rest ? [8, 8] : []);
    ctx.lineWidth = 4;
    ctx.fillStyle = d.hit ? GREEN : "#ffffff";
    ctx.strokeStyle = d.hit ? GREEN : "#ccdcd1";
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = d.hit ? "white" : DIM;
    ctx.font = `700 30px ${FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(d.label, x, top + size / 2 + 1);
  });
  ctx.textBaseline = "alphabetic";

  // Footer
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText("Confused? Just do the next 15 minutes.", W / 2, 1200);
  ctx.fillStyle = BLUE;
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText(siteUrl().replace(/^https?:\/\//, ""), W / 2, 1262);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the picture."))), "image/png"),
  );
}

const FILE = "solo-rise-progress.png";

// Can this device share a picture (not just a link)?
export function canShareImage(blob: Blob) {
  if (Capacitor.isNativePlatform()) return true;
  const file = new File([blob], FILE, { type: "image/png" });
  return !!navigator.canShare?.({ files: [file] });
}

// Open the share sheet. Returns false if the person closed it without sharing.
export async function shareImage(blob: Blob, text: string) {
  try {
    if (Capacitor.isNativePlatform()) {
      const [{ Filesystem, Directory }, { Share }] = await Promise.all([
        import("@capacitor/filesystem"),
        import("@capacitor/share"),
      ]);
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const { uri } = await Filesystem.writeFile({ path: FILE, data, directory: Directory.Cache });
      await Share.share({ title: "My Solo Rise progress", text, files: [uri], dialogTitle: "Share your progress" });
      return true;
    }
    await navigator.share({ files: [new File([blob], FILE, { type: "image/png" })], text });
    return true;
  } catch (e) {
    // Closing the share sheet is not an error
    const msg = e instanceof Error ? e.name + " " + e.message : String(e);
    if (/abort|cancel/i.test(msg)) return false;
    throw e;
  }
}

export function downloadImage(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILE;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
