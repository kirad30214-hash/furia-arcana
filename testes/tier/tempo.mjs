import { medir } from './base.mjs';
const t = Date.now(); const v = medir({ forma: 'disparo', el: ['fogo', 'fogo', 'fogo'], runas: [] }); console.log(v, (Date.now() - t) + ' ms'); 
const t2 = Date.now(); console.log(medir({ forma: 'explosao', el: ['arcano', 'arcano', 'arcano'], runas: [] }), (Date.now() - t2) + ' ms'); process.exit(0);
