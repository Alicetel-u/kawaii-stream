'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
class Elem{
 constructor(){this.children=[];this.attrs={};this.dataset={};this.handlers={};this.style={setProperty(){}};this.hidden=false}
 addEventListener(t,f){this.handlers[t]=f}
 click(){a.equal(typeof this.handlers.click,'function');this.handlers.click()}
 set src(v){this.attrs.src=v;this.complete=true;this.naturalWidth=1200}
 getAttribute(k){return this.attrs[k]??null}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}
 replaceChildren(...x){this.children=x}append(...x){this.children.push(...x)}
 focus(){}
}
function init(){
 const elems={}, by=k=>elems[k]??=new Elem();
 const w={}, c=vm.createContext({window:w, document:{getElementById:by,createElement:()=>new Elem(),createTextNode:x=>x,addEventListener(){}},matchMedia:()=>({matches:true}),requestAnimationFrame:f=>f(),Image:Elem});
 for(const n of ['chapter2','chapter3','chapter4','chapter5','chapter6','novel'])vm.runInContext(fs.readFileSync('web/'+n+'.js','utf8'),c,{filename:n});
 return {by,packs:w.MILK_CHAPTERS};
}
const base=init(), count=()=>base.by('counter').children[0], getArt=()=>base.by('scene-art').getAttribute('src'), choose=j=>base.by('choices').children[j].click();
const advance=()=>{for(let i=0;i<100;i++){if(!base.by('choices').hidden)return i; base.by('dialogue').click()}a.fail('no next decision')};
base.by('start').click();
const badPositions=[2,0,1,2,0,1], passed=[];
for(let ch=1;ch<=6;ch++){
  const ds=advance();a.equal(base.by('choices').children.length,2);
  const initial=count(), retryPic='art/'+base.packs[ch].states[base.packs[ch].entry].art+'.webp';
  choose(ch%2);
  advance();a.equal(base.by('choices').children.length,3);
  choose(badPositions[ch-1]);
  const badImages=new Set(); let badBeats=0;
  while(base.by('choices').hidden){badBeats++;badImages.add(getArt());base.by('dialogue').click();a.ok(badBeats<20)}
  badBeats++;badImages.add(getArt());a.equal(badImages.size,3);a.ok(badBeats>=8);
  a.equal(base.by('choices').children[0].textContent,'章のはじめに戻る');choose(0);
  a.equal(getArt(),retryPic);a.equal(count(),initial);
  const d=advance();a.equal(base.by('choices').children.length,2);choose((ch+1)%2);
  advance();choose((badPositions[ch-1]+1)%3);
  let steps=0; const exitArt=ch===6?'art/epilogue.webp':'art/'+base.packs[ch+1].states[base.packs[ch+1].entry].art+'.webp';
  while(getArt()!==exitArt){a.ok(steps++<20,'did not reach next chapter');base.by('dialogue').click()}
  passed.push({chapter:ch,dailyBeats:d+1,badBeats,badArt:badImages.size,score:count()});
}
advance();a.equal(base.by('choices').children[0].textContent,'タイトルへ');
const names=new Set(['title','logo','epilogue']);
const stat=[];for(let ch=1;ch<=6;ch++){const c=base.packs[ch], vals=Object.values(c.states), gains=vals.map(s=>s.gain).filter(Boolean); for(const s of vals) if(s.art)names.add(s.art);stat.push({ch,states:vals.length,gains:[Math.min(...gains),Math.max(...gains)]});}
console.log(JSON.stringify({passed,stat,artCount:names.size,missing:[...names].filter(n=>!fs.existsSync('web/art/'+n+'.webp'))},null,2));
