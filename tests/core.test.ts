import { describe, expect, it } from 'vitest';
import { addPart, createMonster, monsterToJson, removePart, renderMonsterSvg, sanitizeMonster, updatePart } from '../src/index.js';
describe('monster core',()=>{
 it('creates deterministic monsters from a seed',()=>{expect(createMonster('same-seed')).toEqual(createMonster('same-seed'));expect(createMonster('same-seed')).not.toEqual(createMonster('different-seed'));});
 it('supports arbitrary repeated anatomy',()=>{let m=createMonster('anatomy');m=addPart(addPart(m,'eye'),'eye');m=addPart(addPart(addPart(m,'leg'),'leg'),'leg');expect(m.parts.filter(p=>p.kind==='eye').length).toBeGreaterThan(2);expect(m.parts.filter(p=>p.kind==='leg').length).toBeGreaterThan(2);});
 it('updates and removes individual parts without removing the body',()=>{const m=addPart(createMonster('parts'),'wing'),w=m.parts.find(p=>p.kind==='wing')!;expect(updatePart(m,w.id,{opacity:.3}).parts.find(p=>p.id===w.id)?.opacity).toBe(.3);expect(removePart(m,'body-1').parts.some(p=>p.kind==='body')).toBe(true);});
 it('renders transparent SVG and serializes JSON',()=>{const m=createMonster('export');expect(renderMonsterSvg(m)).toContain('<svg');expect(renderMonsterSvg(m)).not.toContain('<rect');expect(JSON.parse(monsterToJson(m)).v).toBe(1);});
 it('sanitizes valid input and rejects invalid versions',()=>{const m=createMonster('sanitize');expect(sanitizeMonster(m)).toBeDefined();expect(sanitizeMonster({...m,v:999})).toBeUndefined();});
});