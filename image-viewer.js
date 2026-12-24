(() => {
  if (document.getElementById('publication-image-viewer')) return;
  const selector = '.card img, img.cover, .article-body img, .article-card img';
  const style = document.createElement('style');
  style.textContent = `${selector}{cursor:zoom-in}#publication-image-viewer{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#000e;color:white;z-index:2147483647}#publication-image-viewer::backdrop{background:#000e}.piv-tools{position:absolute;top:12px;right:12px;display:flex;gap:8px;z-index:2}.piv-tools button{font:700 22px system-ui;color:white;background:#243044;border:1px solid #8794a5;border-radius:8px;padding:8px 14px;cursor:pointer}.piv-stage{position:absolute;inset:65px 0 0;overflow:auto;display:flex;align-items:flex-start;justify-content:flex-start;touch-action:pan-x pan-y}.piv-stage img{display:block;margin:auto;max-width:none;max-height:none;object-fit:contain;flex:none;cursor:zoom-in}`;
  document.head.append(style);
  const dialog = document.createElement('dialog'); dialog.id='publication-image-viewer'; dialog.setAttribute('aria-label','Image viewer');
  dialog.innerHTML='<div class="piv-tools"><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-z="0" aria-label="Close">×</button></div><div class="piv-stage"><img alt=""></div>';
  document.body.append(dialog); const stage=dialog.querySelector('.piv-stage'), image=stage.querySelector('img'); let scale=1, base=1, previous, overflow='';
  const resize=()=>{if(!image.naturalWidth)return; base=Math.min(stage.clientWidth/image.naturalWidth,stage.clientHeight/image.naturalHeight,1); image.style.width=Math.round(image.naturalWidth*base*scale)+'px'; image.style.height='auto';};
  const zoom=(delta)=>{scale=Math.max(1,Math.min(5,scale*delta));resize();};
  image.onload=resize; window.addEventListener('resize',resize);
  dialog.querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.z);if(!n)dialog.close();else zoom(n>0?1.3:1/1.3);});
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15);},{passive:false});
  let distance=0; stage.addEventListener('touchstart',e=>{if(e.touches.length===2)distance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);},{passive:true});
  stage.addEventListener('touchmove',e=>{if(e.touches.length!==2||!distance)return;e.preventDefault();const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom(d/distance);distance=d;},{passive:false}); stage.addEventListener('touchend',()=>distance=0);
  stage.onclick=e=>{if(e.target===stage)dialog.close();else if(e.target===image)zoom(scale===1?2:1/scale);};
  dialog.addEventListener('close',()=>{image.removeAttribute('src');document.body.style.overflow=overflow;previous?.focus();});
  function open(target){previous=document.activeElement;scale=1;overflow=document.body.style.overflow;image.alt=target.alt;image.src=target.dataset.fullSrc||target.currentSrc||target.src;dialog.showModal();document.body.style.overflow='hidden';resize();}
  document.addEventListener('click',e=>{const target=e.target.closest?.(selector);if(!target||new URLSearchParams(location.search).get('admin')==='1')return;e.preventDefault();e.stopImmediatePropagation();open(target);},true);
  document.querySelectorAll(selector).forEach(img=>{if(!img.closest('a,button')){img.tabIndex=0;img.setAttribute('role','button');img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(img);}});}});
})();