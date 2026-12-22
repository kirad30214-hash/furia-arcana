import { medir } from './base.mjs';
for (const s of [3, 5, 10, 20, 40]) console.log(s, JSON.stringify(medir({ forma: 'disparo', el: ['sangue', 'sangue', 'acido'], runas: [] }, 3, s)), JSON.stringify(medir({ forma: 'feixe', el: ['sangue', 'acido', 'terra'], runas: [] }, 3, s)), JSON.stringify(medir({ forma: 'disparo', el: ['ferro', 'agua', 'sangue'], runas: ['eco','semente','avesso'] }, 3, s)));
process.exit(0);
