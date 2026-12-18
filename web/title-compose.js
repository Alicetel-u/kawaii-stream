(() => {
  if(typeof HTMLCanvasElement==='undefined')return;
  // Compose the supplied opaque JPGs over the unmodified illustration.
  // Drop the flat neutral surround at render time; keep the original letters.
  for(const id of ['title-mark','title-start-mark']){
    const canvas=document.getElementById(id);
    const input=new Image();
    input.onload=()=>{
      const width=input.naturalWidth,height=input.naturalHeight,count=width*height;
      const source=document.createElement('canvas');source.width=width;source.height=height;
      const cx=source.getContext('2d',{willReadFrequently:true});
      if(!cx)return;
      cx.drawImage(input,0,0);
      const data=cx.getImageData(0,0,width,height), rgba=data.data;
      const solid=new Uint8Array(count), labels=new Uint8Array(count), q=new Int32Array(count);
      for(let p=0;p<count;p++){
        const x=p%width,y=Math.floor(p/width),k=p*4;
        // These two JPGs have a neutral textured surround, not an alpha channel.
        const r=rgba[k],g=rgba[k+1],b=rgba[k+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
        const legal=id==='title-mark'?y>Math.round(height*.14)&&y<Math.round(height*.92):y>Math.round(height*.19)&&y<Math.round(height*.78);
        if(legal&&((hi>=203&&lo>=164)||(hi>=178&&hi-lo>=44&&((r>=g+28)||(b>=g+21)||(hi>=220&&g>=r-48)))))solid[p]=1;
      }
      let left=width,top=height,right=-1,bottom=-1;
      const minimum=id==='title-mark'?22:35;
      for(let root=0;root<count;root++){
        if(!solid[root]||labels[root])continue;
        let read=0,n=1; q[0]=root;labels[root]=1;
        while(read<n){
          const p=q[read++],x=p%width,y=Math.floor(p/width);
          for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
            if((!dx&&!dy)||x+dx<0||x+dx>=width||y+dy<0||y+dy>=height)continue;
            const v=p+dy*width+dx;
            if(solid[v]&&!labels[v]){labels[v]=1;q[n++]=v;}
          }
        }
        if(n>=minimum)for(let j=0;j<n;j++){
          const v=q[j],x=v%width,y=Math.floor(v/width);labels[v]=2;
          left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
        }
      }
      if(right<left||bottom<top)return;
      // A short halo around the object retains the pale keyline.
      const pad=4,radius=4;
      left=Math.max(0,left-pad);right=Math.min(width-1,right+pad);
      top=Math.max(0,top-pad);bottom=Math.min(height-1,bottom+pad);
      const margin=new Uint8Array(count);
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const p=y*width+x;
        if(labels[p]!==2)continue;
        for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
          const d=dx*dx+dy*dy;if(d>radius*radius||x+dx<0||x+dx>=width||y+dy<0||y+dy>=height)continue;
          const v=p+dy*width+dx;
          margin[v]=Math.max(margin[v],d<=3?255:d<=8?230:d<=12?145:70);
        }
      }
      // Protect dark enclosed artwork (outline, letter shadows) from the matte.
      let read=0,n=0;
      const flood=p=>{if(!margin[p]&&!labels[p]){labels[p]=3;q[n++]=p;}};
      for(let x=left;x<=right;x++){flood(top*width+x);flood(bottom*width+x);}
      for(let y=top;y<=bottom;y++){flood(y*width+left);flood(y*width+right);}
      while(read<n){const p=q[read++],x=p%width,y=Math.floor(p/width);if(x>left)flood(p-1);if(x<right)flood(p+1);if(y>top)flood(p-width);if(y<bottom)flood(p+width);}
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const p=y*width+x;rgba[p*4+3]=margin[p]||(!labels[p]?255:0);
      }
      cx.putImageData(data,0,0);
      canvas.width=right-left+1;canvas.height=bottom-top+1;
      const out=canvas.getContext('2d');if(!out)return;
      out.drawImage(source,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
      canvas.dataset.ready='true';
      if(id==='title-start-mark')document.getElementById('start').dataset.ready='true';
    };
    input.src=canvas.dataset.src;
  }
})();
