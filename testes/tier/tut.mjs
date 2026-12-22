import { iniciar } from '../qa/simulador.mjs';
const { A, J, s, tick } = await iniciar('Tut', 3);
const i = 8; s.tut = i; s.abates = 5; delete s.tutAbates; s.ajuda = {};
console.log('passo', A.tut.passo()); tick(.05, 5); console.log('depois de 5 quadros', A.tut.passo(), 'tutAbates', s.tutAbates);
s.abates = 6; tick(.05, 3); console.log('depois de um abate', A.tut.passo());
process.exit(0);
