// any check in here with the rider's own movements: node --import ./k2/own.mjs k2/rest.mjs
const S=process.env.SITE?`file://${process.env.SITE}/`:new URL('../site/',import.meta.url).href;(await import(S+'motion.js')).MOVES.own=true;
