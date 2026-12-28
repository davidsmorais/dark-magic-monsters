import { createMonster, addPart, renderMonsterSvg, monsterToJson } from '../src/index.js';
let monster = createMonster('cave-troll-07');
monster = addPart(monster, 'eye'); monster = addPart(monster, 'tentacle');
const svg = renderMonsterSvg(monster), json = monsterToJson(monster);
console.log({ svg, json });