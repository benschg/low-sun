// any check in here with the rider's own movements: node --import ./k2/own.mjs k2/rest.mjs. B=heavy: with that build
const S=process.env.SITE?`file://${process.env.SITE}/`:new URL('../site/',import.meta.url).href;const{MOVES}=await import(S+'motion.js');MOVES.own=true;if(process.env.B)MOVES.build=Array(4).fill(process.env.B);
