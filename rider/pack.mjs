// Puts the new rider's things where the game reads them: site/assets/own/rider.json and rider.bin, from dress.mjs. node pack.mjs
import fs from 'fs';import * as L from './lib.mjs';const d=L.ROOT+'site/assets/own/';fs.mkdirSync(d,{recursive:true});for(const e of['json','bin'])fs.copyFileSync(L.OUT+'dress.'+e,d+'rider.'+e);console.log(fs.statSync(d+'rider.bin').size,'bytes');
