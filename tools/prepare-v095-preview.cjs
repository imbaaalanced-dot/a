/* Stage only the isolated v0.95 preview. The source dist/ and live build stay intact. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {stampBuildMetadata}=require('./stamp-build-metadata.cjs');
const source=path.resolve(__dirname,'../dist'),output=path.resolve(process.argv[2]||'/tmp/td2-v095-preview');
assert.ok(!output.startsWith(source+path.sep)&&output!==source,'preview output must be separate from dist');
fs.mkdirSync(output,{recursive:true});fs.cpSync(source,output,{recursive:true,filter:file=>!['ansturm','td2-ansturm-tutorial'].includes(path.relative(source,file).split(path.sep)[0])});
const bootstrap=fs.readFileSync(path.join(__dirname,'v095-preview-storage.js'),'utf8');
let html=fs.readFileSync(path.join(output,'index.html'),'utf8');
const sha=process.env.TD2_PREVIEW_SHA||'local';
html=stampBuildMetadata(html,{sha,channel:'v095-preview'});
html=html.replace('<head>','<head>\n  <script>\n'+bootstrap+'\n</script>');
// Add a clear preview badge without changing the product release metadata.
html=html.replace('<body>','<body>\n  <aside style="position:fixed;z-index:20000;bottom:0;left:0;right:0;padding:4px;background:#102128;color:#f0ce8f;text-align:center;font:12px system-ui;pointer-events:none">v0.95 Menüvorschau · eigener Spielstand</aside>');
fs.writeFileSync(path.join(output,'index.html'),html);
fs.writeFileSync(path.join(output,'build-sha.txt'),sha+'\n');
console.log('Staged isolated v0.95 preview at '+output);
