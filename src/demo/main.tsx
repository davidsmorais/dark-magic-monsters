import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { addPart, createMonster, monsterToJson, removePart, updatePart } from '../index.js';
import type { MonsterConfig, MonsterPartKind } from '../core/types.js';
import { renderMonsterSvg } from '../core/render.js';
import { monsterToPngBlob } from '../react/export.js';
import './style.css';
const kinds: MonsterPartKind[] = ['eye','mouth','arm','leg','wing','tail','horn','tentacle','spike','fin','tooth'];
// Repaint the parts that take their color from the edited palette slot.
const slot = (kind: MonsterPartKind) => kind==='eye'||kind==='mouth'||kind==='tooth' ? undefined : kind==='wing' ? 'secondary' : kind==='horn'||kind==='spike' ? 'accent' : 'primary';
function recolor(m: MonsterConfig, key: 'primary'|'secondary'|'accent', color: string): MonsterConfig { return {...m,palette:{...m.palette,[key]:color},parts:m.parts.map(p=>slot(p.kind)===key?{...p,color}:p)}; }
function download(name: string, blob: Blob) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); }
function App() {
 const [seed,setSeed]=useState('cave-troll-07'),[monster,setMonster]=useState(()=>createMonster('cave-troll-07'));
 const svg=useMemo(()=>renderMonsterSvg(monster,{width:420,height:420}),[monster]);
 const randomize=()=>{const next=Math.random().toString(36).slice(2,9);setSeed(next);setMonster(createMonster(next));};
 const add=(kind:MonsterPartKind)=>setMonster(m=>addPart(m,kind));
 return <main className="shell"><header><div><span className="eyebrow">DARK MAGIC STUDIOS / CREATURE LAB</span><h1>Monster <em>Creator</em></h1><p>Build strange little things. No anatomy rules. No limits.</p></div><button className="primary" onClick={randomize}>↻ Random monster</button></header>
 <section className="workspace"><div className="preview-panel"><div className="panel-top"><span>LIVE PREVIEW</span><span className="seed">SEED · {monster.seed}</span></div><div className="checker"><div dangerouslySetInnerHTML={{__html:svg}} /></div><div className="export-row"><button onClick={()=>download(`${monster.name.toLowerCase()}.json`,new Blob([monsterToJson(monster)],{type:'application/json'}))}>Export JSON ↓</button><button onClick={()=>download(`${monster.name.toLowerCase()}.svg`,new Blob([svg],{type:'image/svg+xml'}))}>Export SVG ↓</button><button onClick={async()=>download(`${monster.name.toLowerCase()}.png`,await monsterToPngBlob(monster,1024))}>Export PNG ↓</button></div></div>
 <aside className="controls"><div className="control-section"><label>CREATURE NAME</label><input value={monster.name} onChange={e=>setMonster(m=>({...m,name:e.target.value}))}/><label>GENERATION SEED</label><div className="inline"><input value={seed} onChange={e=>setSeed(e.target.value)}/><button onClick={()=>setMonster(createMonster(seed))}>Generate</button></div></div>
 <div className="control-section"><label>ADD ANATOMY</label><div className="part-grid">{kinds.map(k=><button key={k} onClick={()=>add(k)}>+ {k}</button>)}</div></div>
 <div className="control-section"><label>ANATOMY · {monster.parts.length} PARTS</label><div className="parts-list">{monster.parts.map(p=><div className="part-row" key={p.id}><span><b>{p.kind}</b><small>{p.variant} · {p.id}</small></span><input aria-label={`${p.id} color`} type="color" value={p.color} onChange={e=>setMonster(m=>updatePart(m,p.id,{color:e.target.value}))}/><button disabled={p.kind==='body'} onClick={()=>setMonster(m=>removePart(m,p.id))}>×</button></div>)}</div></div>
 <div className="control-section"><label>PALETTE</label><div className="palette">{(['primary','secondary','accent'] as const).map(key=><label key={key}>{key}<input type="color" value={monster.palette[key]} onChange={e=>setMonster(m=>recolor(m,key,e.target.value))}/></label>)}</div></div></aside></section><footer>DATA-FIRST · SEEDED · SVG · GODOT-FRIENDLY JSON</footer></main>;
}
createRoot(document.getElementById('root')!).render(<App />);