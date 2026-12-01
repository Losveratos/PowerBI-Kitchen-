#!/usr/bin/env node
/* Vertragstest MockupKitchen 1.0 (specVersion 4), ein Befehl aus dem Repo-Wurzelordner:
     node tests/mockup/contract.test.js
   1. Exportiert die fünf Szenarien frisch aus dem Tool (contract.generate.js --check) und vergleicht sie mit den
      Golden-Specs in contract.fixtures/. Eine Abweichung heißt: export.js hat den Vertrag verändert. Gewollt? Dann
      Schema und spec-format.md nachziehen, Fixtures neu erzeugen, dwg informieren.
   2. Jede Golden-Spec läuft durch den Skill: --validate (mit dem eingebauten Validator, ohne Paket jsonschema)
      und --plan mit Sollbild. Die ausführlichen Prüfungen stehen in .claude/skills/mockup-to-powerbi/tests/run_tests.py
      (Gruppe „Vertrag specVersion 4“).
   Ausgabe knapp, Exit 1 bei einem Befund. Braucht Node, Python 3 und Playwright (global oder PLAYWRIGHT_DIR). */
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const FIX = path.join(__dirname, 'contract.fixtures');
const SKILL = path.join(ROOT, '.claude', 'skills', 'mockup-to-powerbi', 'scripts', 'mockup_to_pbir.py');
const PY = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (d ? '\n     ' + String(d).trim().split('\n').slice(-3).join('\n     ') : '')); } };

const gen = spawnSync(process.execPath, [path.join(__dirname, 'contract.generate.js'), '--check'], { cwd: ROOT, encoding: 'utf8' });
ok(gen.status === 0, 'Export aus dem Tool = Golden-Specs (contract.generate.js --check)', (gen.stdout || '') + (gen.stderr || ''));

const specs = fs.readdirSync(FIX).filter(f => f.endsWith('.mockup-spec.json')).sort();
ok(specs.length >= 5, 'fünf Golden-Specs vorhanden', specs.length);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-contract-'));
const env = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1', MOCKUP_NO_JSONSCHEMA: '1' });
try {
  for (const f of specs) {
    const name = f.replace('.mockup-spec.json', ''), file = path.join(FIX, f);
    const spec = JSON.parse(fs.readFileSync(file, 'utf8'));
    ok(spec.meta && spec.meta.specVersion === 4, name + ': specVersion 4');
    const v = spawnSync(PY, [SKILL, file, '--validate'], { encoding: 'utf8', env });
    ok(v.status === 0 && /Spec in Ordnung: specVersion 4/.test(v.stdout) && !/specHash passt nicht/.test(v.stderr), name + ': --validate', v.stdout + v.stderr);
    const out = path.join(tmp, name);
    const b = spawnSync(PY, [SKILL, file, '--out', out, '--report', 'Test.Report', '--plan'], { encoding: 'utf8', env });
    const accFile = path.join(out, 'acceptance.json');
    ok(b.status === 0 && fs.existsSync(accFile), name + ': --plan', b.stderr);
    if (fs.existsSync(accFile)) ok(JSON.parse(fs.readFileSync(accFile, 'utf8')).specHash === spec.meta.specHash, name + ': Sollbild-Hash = specHash');
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log('Vertrag specVersion 4: ' + pass + ' ok, ' + fail + ' Befund(e)');
process.exit(fail ? 1 : 0);
