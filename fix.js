const fs = require('fs');
const path = require('path');

function fix(dir) {
  for (const file of fs.readdirSync(dir)) {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) fix(p);
    else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      let content = fs.readFileSync(p, 'utf8');
      
      // Fix missing quotes around rgba
      content = content.replace(/borderColor: rgba\(/g, "borderColor: 'rgba(");
      content = content.replace(/15\),/g, "15)',");
      content = content.replace(/3\),/g, "3)',");
      
      // Some properties might just be backgroundColor
      content = content.replace(/backgroundColor: rgba\(/g, "backgroundColor: 'rgba(");
      
      // Clean up duplicate quotes if they occurred
      content = content.replace(/''rgba/g, "'rgba");
      content = content.replace(/15\)'{2,}/g, "15)'");
      content = content.replace(/3\)'{2,}/g, "3)'");
      
      fs.writeFileSync(p, content);
    }
  }
}
fix('src');
console.log('Fixed quotes');
