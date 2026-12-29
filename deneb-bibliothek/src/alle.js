/* Lädt Kern und alle Typen in fester Reihenfolge (Node). Im Browser stehen dieselben Dateien als <script>. */
const DATEIEN=['kern.js','typen/zeit.js','typen/struktur.js','typen/zeit2.js','typen/serien.js','typen/kpi.js','typen/weitere.js','ausgabe.js'];
if(typeof module!=='undefined'){ const fs=require('fs'),p=require('path'); require('./kern.js'); DATEIEN.slice(1).forEach(f=>{ if(fs.existsSync(p.join(__dirname,f))) require('./'+f); }); module.exports=globalThis.CKD; module.exports.DATEIEN=DATEIEN; }
