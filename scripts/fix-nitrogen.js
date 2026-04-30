import fs from 'fs';
import path from 'path';

const TARGET_DIR =
  './nitrogen/generated/android/kotlin/com/margelo/nitro/a11ynitro/views';

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');

  // 1. Replace class inheritance
  content = content.replace(
    /SimpleViewManager<\s*View\s*>/g,
    'ViewGroupManager<ViewGroup>'
  );

  // 2. Replace View type (but not imports yet)
  content = content.replace(/\bView\b/g, 'ViewGroup');

  // 3. Replace SimpleViewManager import
  content = content.replace(
    /import com\.facebook\.react\.uimanager\.SimpleViewManager/g,
    'import com.facebook.react.uimanager.ViewGroupManager'
  );

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`  ✓ patched: ${filePath}`);
}

function walk(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      walk(full);
    } else if (file.endsWith('.kt') && file.includes('View')) {
      processFile(full);
    }
  }
}

console.log(`fix-nitrogen: scanning ${TARGET_DIR}`);
walk(TARGET_DIR);
console.log('fix-nitrogen: done');
