const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const errors = [];
for (const name of fs.readdirSync(path.join(root,'js')).filter(n=>n.endsWith('.js'))) {
  try { execFileSync(process.execPath,['--check',path.join(root,'js',name)],{stdio:'pipe'}); }
  catch(e) { errors.push(name+': '+String(e.stderr)); }
}
for (const name of fs.readdirSync(root).filter(n=>n.endsWith('.html'))) {
  const html=fs.readFileSync(path.join(root,name),'utf8');
  for(const match of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi)){
    const url=match[1];
    if(/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue;
    const target=path.resolve(root,url.split(/[?#]/)[0].replace(/^\//,''));
    if(!fs.existsSync(target)) errors.push(name+': missing '+url);
  }
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('JavaScript syntax and local script/link targets passed.');
