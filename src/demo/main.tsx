import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { addPart, BODY_VARIANTS, createBlankMonster, createMonster, cyclePart, PART_VARIANTS, monsterToJson, removePart, reshapeBody, updatePart } from '../index.js';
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
 const [pixelated,setPixelated]=useState(false),[sprite,setSprite]=useState('');
 useEffect(()=>{if(!pixelated)return;let url='',stale=false;monsterToPngBlob(monster,432,{pixelated:true}).then(blob=>{if(stale)return;url=URL.createObjectURL(blob);setSprite(url);});return()=>{stale=true;if(url)URL.revokeObjectURL(url);};},[monster,pixelated]);
 const body=monster.parts.find(p=>p.kind==='body');
 const startBlank=()=>setMonster(createBlankMonster(seed));
 const [selectedId,setSelectedId]=useState('');
 const selected=monster.parts.find(p=>p.id===selectedId&&p.kind!=='body');
 const cycle=(id:string,step:1|-1)=>{setSelectedId(id);setMonster(m=>cyclePart(m,id,step));};
 const add=(kind:MonsterPartKind)=>{const next=addPart(monster,kind);setMonster(next);setSelectedId(next.parts[next.parts.length-1]!.id);};
 return <main className="shell"><header><div><span className="eyebrow">DARK MAGIC STUDIOS / CREATURE LAB</span><h1>Monster <em>Creator</em></h1><p>Build strange little things. No anatomy rules. No limits.</p></div><div className="header-actions"><button onClick={startBlank}>Start from zero</button><button className="primary" onClick={randomize}>↻ Random monster</button></div></header>
 <section className="workspace"><div className="preview-panel"><div className="panel-top"><span>LIVE PREVIEW</span><span className="seed">SEED · {monster.seed}</span></div><div className="checker">{pixelated&&sprite?<img className="sprite" src={sprite} alt={monster.name}/>:<div dangerouslySetInnerHTML={{__html:svg}} />}</div><label className="toggle"><input type="checkbox" checked={pixelated} onChange={e=>setPixelated(e.target.checked)}/>8-BIT MODE (preview and PNG)</label><div className="export-row"><button onClick={()=>download(`${monster.name.toLowerCase()}.json`,new Blob([monsterToJson(monster)],{type:'application/json'}))}>Export JSON ↓</button><button onClick={()=>download(`${monster.name.toLowerCase()}.svg`,new Blob([svg],{type:'image/svg+xml'}))}>Export SVG ↓</button><button onClick={async()=>download(`${monster.name.toLowerCase()}.png`,await monsterToPngBlob(monster,pixelated?1152:1024,{pixelated}))}>Export PNG ↓</button></div></div>
 <aside className="controls"><div className="control-section"><label>CREATURE NAME</label><input value={monster.name} onChange={e=>setMonster(m=>({...m,name:e.target.value}))}/><label>GENERATION SEED</label><div className="inline"><input value={seed} onChange={e=>setSeed(e.target.value)}/><button onClick={()=>setMonster(createMonster(seed))}>Generate</button></div></div>
 {body&&<div className="control-section"><label>BODY SHAPE</label><div className="part-grid">{BODY_VARIANTS.map(v=><button key={v} aria-pressed={body.variant===v} onClick={()=>setMonster(m=>reshapeBody(m,{variant:v}))}>{v}</button>)}</div>{([['scaleX','Width'],['scaleY','Height']] as const).map(([key,text])=><label className="slider" key={key}>{text}<input type="range" min="0.6" max="1.4" step="0.01" value={body[key]} onChange={e=>setMonster(m=>reshapeBody(m,{[key]:Number(e.target.value)}))}/></label>)}</div>}
 <div className="control-section"><label>ADD ANATOMY</label><div className="part-grid">{kinds.map(k=><button key={k} onClick={()=>add(k)}>+ {k}</button>)}</div>{selected&&<div className="cycler"><button aria-label="Previous style" onClick={()=>cycle(selected.id,-1)}>‹</button><span aria-live="polite"><b>{selected.variant}</b> {selected.kind}<small>{(PART_VARIANTS[selected.kind]?.indexOf(selected.variant)??0)+1} of {PART_VARIANTS[selected.kind]?.length} · {selected.id}</small></span><button aria-label="Next style" onClick={()=>cycle(selected.id,1)}>›</button></div>}</div>
 <div className="control-section"><label>ANATOMY · {monster.parts.length} PARTS</label><div className="parts-list">{monster.parts.map(p=><div className="part-row" key={p.id}><span><b>{p.kind}</b><small>{p.variant} · {p.id}</small></span>{p.kind!=='body'&&<><button aria-label={`${p.id} previous style`} onClick={()=>cycle(p.id,-1)}>‹</button><button aria-label={`${p.id} next style`} onClick={()=>cycle(p.id,1)}>›</button></>}<input aria-label={`${p.id} color`} type="color" value={p.color} onChange={e=>setMonster(m=>updatePart(m,p.id,{color:e.target.value}))}/><button disabled={p.kind==='body'} onClick={()=>setMonster(m=>removePart(m,p.id))}>×</button></div>)}</div></div>
 <div className="control-section"><label>PALETTE</label><div className="palette">{(['primary','secondary','accent'] as const).map(key=><label key={key}>{key}<input type="color" value={monster.palette[key]} onChange={e=>setMonster(m=>recolor(m,key,e.target.value))}/></label>)}</div></div></aside></section><footer>DATA-FIRST · SEEDED · SVG · GODOT-FRIENDLY JSON</footer></main>;
}
createRoot(document.getElementById('root')!).render(<App />);