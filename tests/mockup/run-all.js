#!/usr/bin/env node
'use strict';
/* Kurzweg zum Sammel-Runner, damit es wie beim Rechner auch unter tests/ einen Einstieg gibt.
   Alle Argumente gehen unverändert an scripts/mockup-check.js. */
const path = require('path');
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'scripts', 'mockup-check.js')].concat(process.argv.slice(2)), { stdio: 'inherit' });
process.exit(r.status == null ? 1 : r.status);
