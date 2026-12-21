/* The caller advances only its foreground clock. The game engine does not tick during this sequence. */
((factory)=>{
 if(typeof module!=='undefined'&&module.exports)module.exports=factory;
 else window.makeMusouCountIn144=factory;
})(({show,done})=>{
 const full=[['ready',1.348],['3',1.020],['2',.905],['1',.835],['go',.610]];
 const quick=[full[0],full[4]];
 let index=-1,elapsed=0,beats=full;
 return {
  start(stage=1){beats=stage===1?full:quick;index=0;elapsed=0;show(beats[0][0]);},
  tick(dt){
   if(index<0)return;
   elapsed+=Math.max(0,dt);
   while(index>=0&&elapsed+1e-7>=beats[index][1]){
    elapsed=Math.max(0,elapsed-beats[index][1]);index++;
    if(index===beats.length){index=-1;show('');done();return;}
    show(beats[index][0]);
   }
  }
 };
});
