const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// Generate a single icon at a given size and save to a file
function generateIcon(size, filePath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const pad = size * 0.08;

  // --- Background: dark blue rounded rect ---
  const radius = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(pad + radius, pad);
  ctx.lineTo(size - pad - radius, pad);
  ctx.quadraticCurveTo(size - pad, pad, size - pad, pad + radius);
  ctx.lineTo(size - pad, size - pad - radius);
  ctx.quadraticCurveTo(size - pad, size - pad, size - pad - radius, size - pad);
  ctx.lineTo(pad + radius, size - pad);
  ctx.quadraticCurveTo(pad, size - pad, pad, size - pad - radius);
  ctx.lineTo(pad, pad + radius);
  ctx.quadraticCurveTo(pad, pad, pad + radius, pad);
  ctx.closePath();
  ctx.fillStyle = '#334960';
  ctx.fill();

  // --- Wallet shape ---
  const wl = size * 0.18;  // wallet left
  const wt = size * 0.30;  // wallet top
  const ww = size * 0.64;  // wallet width
  const wh = size * 0.42;  // wallet height
  const wr = size * 0.06;  // corner radius

  // Wallet body
  ctx.beginPath();
  ctx.moveTo(wl + wr, wt);
  ctx.lineTo(wl + ww - wr, wt);
  ctx.quadraticCurveTo(wl + ww, wt, wl + ww, wt + wr);
  ctx.lineTo(wl + ww, wt + wh - wr);
  ctx.quadraticCurveTo(wl + ww, wt + wh, wl + ww - wr, wt + wh);
  ctx.lineTo(wl + wr, wt + wh);
  ctx.quadraticCurveTo(wl, wt + wh, wl, wt + wh - wr);
  ctx.lineTo(wl, wt + wr);
  ctx.quadraticCurveTo(wl, wt, wl + wr, wt);
  ctx.closePath();
  ctx.fillStyle = '#f46524';
  ctx.fill();

  // Wallet flap (top darker strip)
  ctx.beginPath();
  ctx.moveTo(wl + wr, wt);
  ctx.lineTo(wl + ww - wr, wt);
  ctx.quadraticCurveTo(wl + ww, wt, wl + ww, wt + wr);
  ctx.lineTo(wl + ww, wt + wh * 0.3);
  ctx.lineTo(wl, wt + wh * 0.3);
  ctx.lineTo(wl, wt + wr);
  ctx.quadraticCurveTo(wl, wt, wl + wr, wt);
  ctx.closePath();
  ctx.fillStyle = '#c94e1a';
  ctx.fill();

  // Coin slot circle on right side
  const coinX = wl + ww * 0.76;
  const coinY = wt + wh * 0.65;
  const coinR = size * 0.07;
  ctx.beginPath();
  ctx.arc(coinX, coinY, coinR, 0, Math.PI * 2);
  ctx.fillStyle = '#334960';
  ctx.fill();

  // --- Peso sign ₱ in white ---
  const fontSize = size * 0.22;
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('₱', cx - size * 0.08, cy + size * 0.01);

  // Save to file
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filePath, buffer);
  console.log(`✅ Generated: ${filePath} (${size}x${size})`);
}

// Make sure assets folder exists
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir);

// Generate all required sizes
generateIcon(1024, path.join(assetsDir, 'icon.png'));               // App Store + Expo
generateIcon(1024, path.join(assetsDir, 'adaptive-icon.png'));      // Android adaptive
generateIcon(512,  path.join(assetsDir, 'icon-512.png'));           // Google Play
generateIcon(192,  path.join(assetsDir, 'favicon.png'));            // Web favicon
generateIcon(48,   path.join(assetsDir, 'notification-icon.png')); // Notifications

// Generate feature graphic (1024x500) for Google Play
function generateFeatureGraphic() {
  const w = 1024;
  const h = 500;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, '#2c3e50');
  gradient.addColorStop(1, '#334960');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  // Decorative circles
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.2, h * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 101, 36, 0.1)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(w * 0.1, h * 0.9, h * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 101, 36, 0.07)';
  ctx.fill();

  // App name
  ctx.font = `bold ${h * 0.22}px Arial`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Pitaka', w * 0.08, h * 0.38);

  // Peso sign accent
  ctx.font = `bold ${h * 0.22}px Arial`;
  ctx.fillStyle = '#f46524';
  ctx.fillText('₱', w * 0.08 + h * 0.72, h * 0.38);

  // Tagline
  ctx.font = `${h * 0.075}px Arial`;
  ctx.fillStyle = '#aeb7c0';
  ctx.fillText('Your Personal Budget Tracker', w * 0.08, h * 0.62);

  // Small feature pills
  const features = ['💰 Track Expenses', '📊 Budget Summary', '🐷 Savings Goals'];
  features.forEach((f, i) => {
    const px = w * 0.08 + i * w * 0.27;
    const py = h * 0.80;
    // Pill background
    ctx.beginPath();
    ctx.roundRect(px, py - h * 0.05, w * 0.24, h * 0.10, h * 0.05);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    // Pill text
    ctx.font = `${h * 0.055}px Arial`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(f, px + w * 0.12, py);
  });

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(assetsDir, 'feature-graphic.png'), buffer);
  console.log('✅ Generated: assets/feature-graphic.png (1024x500)');
}

generateFeatureGraphic();

console.log('\n🎉 All icons generated successfully!');
console.log('\nFiles created:');
console.log('  assets/icon.png              → App Store + Expo (1024x1024)');
console.log('  assets/adaptive-icon.png     → Android adaptive icon (1024x1024)');
console.log('  assets/icon-512.png          → Google Play icon (512x512)');
console.log('  assets/favicon.png           → Web favicon (192x192)');
console.log('  assets/feature-graphic.png  → Google Play feature banner (1024x500)');
