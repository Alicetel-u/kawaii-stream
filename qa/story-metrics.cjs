'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const dir=path.join(__dirname,'..','web');
const scripts=[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(m=>m[1]);
function elem(){return {hidden:false,style:{setProperty(){}},dataset:{},getAttribute(){return null},addEventListener(){},removeAttribute(){},replaceChildren(){},append(){}}}
const ctx=vm.createContext({window:{},document:{getElementById:elem,addEventListener(){}},requestAnimationFrame(){},Image:class{}});
for(const name of scripts) vm.runInContext(fs.readFileSync(path.join(dir,name),'utf8'),ctx,{filename:name});
const packs=ctx.window.MILK_CHAPTERS;
const n=(s='')=>[...s.replace(/\s/g,'')].length;
const line=s=>n(s.line);
const chat=s=>(s.chat||[]).reduce((x,[,t])=>x+n(t),0);
const stat={};const add=(a,b)=>a.map((v,i)=>v+b[i]);
const visits=new Map();
const repeats={};
function branch(c,key,seen=new Set()){
 if(c===1&&['set-message','set-paper'].includes(key))key=packs[1].states['c1-live-entry']?'c1-live-entry':'flinch';
 if(key==='advance')return c===6?branch(c,packs[6].ending||'complete',seen):[{count:[0,0,0],type:'advance',shots:[]}];
 if(key==='complete'&&!packs[6].states[key])return [{count:[96,0,2],type:'end',shots:[['complete','epilogue']]}];
 if(['retry','again','title'].includes(key))return [{count:[0,0,0],type:key,shots:[]}];
 const keyId=c+':'+key;
 if(seen.has(keyId))throw Error('cycle '+keyId);
 const s=packs[c].states[key];if(!s)throw Error('missing '+keyId);
 visits.set(keyId,s);
 const tails=s.choices?s.choices.map(([,to])=>to):s.next?[s.next]:[];
 const out=tails.length?tails.flatMap(to=>branch(c,to,new Set([...seen,keyId]))):[{count:[0,0,0],type:c===6?'end':'stopped',shots:[]}];
 return out.map(x=>({count:add(x.count,[line(s),chat(s),1]),type:x.type,shots:[[key,s.art],...x.shots]}));
}
const chooseSummary=(v)=>[0,1,2].map(i=>[Math.min(...v.map(x=>x.count[i])),Math.max(...v.map(x=>x.count[i]))]);
const reach=(c,key,seen=new Set())=>{
  if(c===1&&['set-message','set-paper'].includes(key))key=packs[1].states['c1-live-entry']?'c1-live-entry':'flinch';
  if(seen.has(key))return seen;
  const s=packs[c].states[key];if(!s)return seen;
  seen.add(key);
  if(s.next)reach(c,s.next,seen);
  if(s.choices)for(const [,to] of s.choices)reach(c,to,seen);
  return seen;
};
const sumAll=(v,f)=>v.reduce((total,s)=>total+f(s),0);
let totals=[[0,0],[0,0],[0,0]];
for(let c=1;c<=6;c++){
 const results=branch(c,c===1?'hello':packs[c].entry);
 const notices=new Set();
 for(const {shots} of results){
  let previous=null;const used=new Map();
  for(const [key,art] of shots){if(art!==previous){if(used.has(art))notices.add(used.get(art)+' -> '+key+': '+art);else used.set(art,key);previous=art;}}
 }
 if(notices.size)repeats[c]=[...notices];
 const good=results.filter(x=>x.type===(c===6?'title':'advance')||x.type==='end');
 // Ch1 bad has a quit-to-title route; normal ch1 only reaches advance.
 const normal=c===1?good.filter(x=>x.type==='advance'):good;
 const b=results.filter(x=>x.type==='retry');
 const vals=[...reach(c,c===1?'hello':packs[c].entry)].map(k=>packs[c].states[k]);
 const route=chooseSummary(normal);
 if(route.some(([l])=>!Number.isFinite(l)))throw Error('missing normal route in chapter '+c);
 totals=totals.map((v,i)=>add(v,route[i]));
 stat[c]={states:vals.length,uniquePictures:new Set(vals.map(x=>x.art)).size,bodyChars:sumAll(vals,line),chatChars:sumAll(vals,chat),normalPaths:normal.length,badPaths:b.length,normalRoute:[...route],badRoute:chooseSummary(b)};
}
const all=[...visits.values()];
const pics=[...new Set(all.map(x=>x.art))].sort();
const artFiles=[...new Set([...pics,'title','logo',...(packs[6].ending?[]:['epilogue'])])].sort();
const existing=new Map(), duplicateBytes=[];
const missing=artFiles.filter(x=>!fs.existsSync(path.join(dir,'art',x+'.webp')));
for(const art of artFiles.filter(x=>!missing.includes(x))){
 const bytes=fs.readFileSync(path.join(dir,'art',art+'.webp'));
 if(!bytes.length){missing.push(art);continue;}
 const hash=crypto.createHash('sha256').update(bytes).digest('hex');
 if(existing.has(hash))duplicateBytes.push([existing.get(hash),art]);
 else existing.set(hash,art);
}
console.log(JSON.stringify({chapters:stat,totalStory:{uniquePictures:pics.length,allRenderedAssets:artFiles.length,bodyChars:sumAll(all,line),chatChars:sumAll(all,chat),normalRoute:totals,metricOrder:['dialogueChars','commentChars','screens']},artFiles,nonAdjacentSamePicture:repeats,duplicateBytes,missing},null,2));
if(process.argv.includes('--strict')&&(missing.length||duplicateBytes.length||Object.keys(repeats).length))process.exitCode=1;
