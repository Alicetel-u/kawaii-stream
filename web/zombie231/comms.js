(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Zombie327Comms=api;})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';
const lines={
 'ai-start':['AI','指定区画の感染者を排除してください。',2.36],
 start:['おじさん','さっさと終わらせて、ゆいの元へ帰るぞ！',2.83],
 'ai-supply':['AI','新しい武器を支給します。',1.70],
 supply:['おじさん','助かる！',1.02],
 'ai-next1':['AI','次は地下通路へ進んでください。',2.38],
 next1:['おじさん','了解。先へ進むぞ。',2.15],
 'ai-next2':['AI','最後の区画、大通りへ進んでください。',2.70],
 next2:['おじさん','あと少しだ……！',1.23],
 'ai-boss1':['AI','重装感染者を確認しました。',2.07],
 boss1:['おじさん','道を空けてもらうぞ！',1.44],
 'ai-boss2':['AI','高速変異体が接近しています。',1.99],
 boss2:['おじさん','いい加減、しつこいぞ！',1.83],
 'ai-boss3':['AI','最後の感染者群です。巨大変異体を確認。',3.37],
 boss3:['おじさん','これで最後だ！ ゆい、待ってろ！',2.43],
 'ai-charge':['AI','危険です。離れてください！',1.78]
};
const voices=Object.fromEntries(Object.keys(lines).map(k=>[k,'audio/zombie327/'+k+'.mp3']));
function create({onCue=()=>{},onClear=()=>{},duration=k=>lines[k][2]}={}){
 let queue=[],current=null,until=0,announced=false,replied=false;
 function reset(){queue=[];current=null;until=0;onClear();}
 function add(keys,front=false){if(front){reset();}queue.push(...keys);}
 function event(k,d){
  if(k==='ready')add(['ai-start','start']);
  if(k==='drop'&&d.type==='weapon'&&!announced){announced=true;add(['ai-supply']);}
  if(k==='upgrade'&&announced&&!replied){replied=true;add(['supply']);}
  if(k==='bossWarning')add(['ai-boss'+(d.stage+1)],true);
  if(k==='boss'&&d.stage<2)add(['boss'+(d.stage+1)]);
  if(k==='finalIntroEnd')add(['boss3']);
  if(k==='stageClear')add(['ai-next'+(d.stage+1),'next'+(d.stage+1)],true);
  if(k==='finalCharge')add(['ai-charge'],true);
  if(['finalDetonation','victory','lose'].includes(k))reset();
 }
 function tick(t){if(current&&t>=until){current=null;onClear();}if(!current&&queue.length){const k=queue.shift(),[speaker,line]=lines[k];current=k;until=t+Math.max(1.1,duration(k)+.26);onCue({key:k,speaker,line,until,started:t});}return current;}
 return{event,tick,reset,get current(){return current;}};
}
return{lines,voices,create};
});
