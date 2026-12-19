'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../web/debug-jump67.js'),'utf8');
const window={};
vm.runInNewContext(src,{window});
const gate=window.makeDebugJump67TapGate();
assert.equal(gate(0),false);
assert.equal(gate(900),false);
assert.equal(gate(2250),false,'old press expires');
assert.equal(gate(2440),false);
assert.equal(gate(2690),true);
assert.equal(gate(2700),false,'opening resets the count');
gate(null);
assert.equal(gate(2750),false);
class Element{
 constructor(tag,ownerDocument){this.tag=tag;this.ownerDocument=ownerDocument;this.attrs={};this.handlers={};this.children=[];this.open=false;this.hidden=false;}
 setAttribute(k,v){this.attrs[k]=v;if(k==='hidden')this.hidden=true;}
 append(...nodes){this.children.push(...nodes);}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
 emit(type,event={target:this}){for(const handle of this.handlers[type]||[])handle(event);}
 querySelector(q){return this.children.find(c=>'#'+c.attrs.id===q);}
 showModal(){this.open=true;}
 close(){this.open=false;this.emit('close');}
}
const doc={createElement:tag=>new Element(tag,doc)};
const title=doc.createElement('section'), game=doc.createElement('main');
let clock=0,jumped=null,exited=0;
const options={title,game,onJump:(n,key)=>{jumped=[n,key];},canJump:(n,key)=>key==='hello',onExit:()=>{exited++;},clock:()=>clock};
assert.equal(window.makeDebugJump67({...options,hostname:'alicetel-u.github.io'}),null);
const {corner,dialog}=window.makeDebugJump67({...options,hostname:'localhost'});
function press(src=corner){clock+=240;src.emit('click');title.emit('click',{target:src});}
title.inert=true;for(let i=0;i<3;i++)press();assert(!dialog.open,'boot gate remains in charge');
title.inert=false;
press();press();assert(!dialog.open);
press(doc.createElement('button'));
press();press();assert(!dialog.open,'other title interaction resets gesture');
press();assert(dialog.open);
const find=(root,k,v)=>root.attrs[k]===v?root:root.children.map(ch=>find(ch,k,v)).find(Boolean);
assert(!find(dialog,'data-debug-key','intro-choice'),'nonexistent destinations are omitted');
const choice=find(dialog,'data-debug-key','hello');
assert(choice);choice.emit('click');assert.deepEqual(jumped,[1,'hello']);assert(!dialog.open);
const exit=find(game,'id','debug-jump-exit');assert(exit&&!exit.hidden);
exit.emit('click');assert(exit.hidden);assert.equal(exited,1);
assert.equal(window.makeDebugJump67({...options,hostname:'localhost'}),null,'no duplicate initialization');
if(!process.argv.includes('--source-only'))assert.equal(fs.readFileSync(path.join(__dirname,'../dist/debug-jump67.js'),'utf8'),src);
console.log('Debug controls: triple tap, boot/title rules, route dispatch, exit and production-host guard PASS');
