/* Regenerate the portable, browser-openable build after source changes. */
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
let html=read('index.html').replace(/<link rel="stylesheet" href="style\.css(?:\?[^"]*)?">/,()=>'<style>\n'+read('style.css')+'\n</style>');
for(const f of ['engine.js','world.js','app.js'])html=html.replace(new RegExp('<script src="'+f.replace('.','\\.')+'(?:\\?[^"]*)?"><\\/script>'),()=>'<script>\n'+read(f).replace(/<\/script/gi,'<\\/script')+'\n</script>');
fs.writeFileSync(path.join(__dirname,'Property-Empire.html'),html);
console.log('Generated Property-Empire.html');
