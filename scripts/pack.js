import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const distDir = path.resolve('./dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const zipPath = path.join(distDir, 'pazaryeri-analytics-v1.0.0.zip');
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
}

try {
  // PowerShell Compress-Archive for zero external dependencies
  const command = `powershell -Command "Compress-Archive -Path 'manifest.json', 'icons', 'src' -DestinationPath '${zipPath}' -Force"`;
  execSync(command, { stdio: 'inherit' });
  console.log(`\n🎉 Paketleme Başarılı! Dağıtım dosyası:\n📦 ${zipPath}\n`);
} catch (err) {
  console.error('Paketleme hatası:', err.message);
  process.exit(1);
}
