const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),p=require('path');
const web=p.resolve(__dirname,'../web'),dist=p.resolve(__dirname,'../dist'),read=n=>fs.readFileSync(p.join(web,n),'utf8');
test('centered world-collapse title and bass impact are tied to the active cinematic, once; mute still reveals title',()=>{
 const html=read('index.html'),css=read('tower234-story.css'),n=read('novel.js'),svg=read('art/tower244-world-collapse.svg');
 a(html.includes('id="tower244-world-title"'));a(svg.includes('aria-label="世界崩壊"'));a.equal((svg.match(/<path /g)||[]).length,4);
 a(css.includes('align-items:center;justify-content:center'));a(css.includes('[data-world-collapse-impact="yes"] #tower244-world-title'));
 a(n.includes("impactRequested=false"));a(n.includes("!impactRequested&&elapsed>=720"));a(n.includes("impactRequested=true"));
 a(n.includes("openingAudio.play('game-over-impact',reveal,reveal)"));a(n.includes("if(proAudio?.muted||!openingAudio)reveal()"));
 a(n.includes('delete by("scene").dataset.worldCollapseImpact'));a(n.includes("s.tower234Fx==='glitch')openingAudio?.play('cow104-radio')"));
 a(read('opening-audio.js').includes("if(key==='game-over-impact')return 'audio/outcome78/game-over.mp3'"));
 for(const f of ['index.html','novel.js','tower234-story.css','art/tower244-world-collapse.svg','audio/outcome78/game-over.mp3'])a(fs.readFileSync(p.join(web,f)).equals(fs.readFileSync(p.join(dist,f))));
});
