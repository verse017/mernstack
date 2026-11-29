const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const frontendDir = path.join(__dirname, 'frontend');

console.log('--- Step 1: Checking frontend dependencies ---');
if (!fs.existsSync(path.join(frontendDir, 'node_modules'))) {
  console.log('Installing frontend dependencies...');
  execSync('npm install', { cwd: frontendDir, stdio: 'inherit' });
}

console.log('--- Step 2: Building frontend production assets ---');
execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

console.log('--- Step 3: Copying frontend/build to root public/ directory ---');
const srcDir = path.join(frontendDir, 'build');
const destDir = path.join(__dirname, 'public');

if (fs.existsSync(destDir)) {
  fs.rmSync(destDir, { recursive: true, force: true });
}
fs.mkdirSync(destDir, { recursive: true });
fs.cpSync(srcDir, destDir, { recursive: true });

console.log('--- Step 4: Verification ---');
console.log('Files in root public directory:', fs.readdirSync(destDir));
console.log('Build completed successfully for Vercel deployment!');
