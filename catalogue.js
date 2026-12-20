document.querySelectorAll('.catalogue-image-track').forEach(track=>{
  const gallery=track.closest('.catalogue-image');
  const previous=gallery&&gallery.querySelector('.product-gallery-prev');
  const next=gallery&&gallery.querySelector('.product-gallery-next');
  const images=[...track.querySelectorAll('img')];
  if(!gallery||!previous||!next||images.length<2||!track.clientWidth){
    console.error('Galerie du catalogue ignorée : photos ou commandes manquantes.');
    return;
  }

  const updateControls=()=>{
    const index=Math.max(0,Math.min(images.length-1,Math.round(track.scrollLeft/track.clientWidth)));
    previous.disabled=index===0;
    next.disabled=index===images.length-1;
  };
  const scrollGallery=direction=>{
    const index=Math.max(0,Math.min(images.length-1,Math.round(track.scrollLeft/track.clientWidth)));
    track.scrollTo({
      left:(index+direction)*track.clientWidth,
      behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
    });
  };

  previous.addEventListener('click',()=>scrollGallery(-1));
  next.addEventListener('click',()=>scrollGallery(1));
  track.addEventListener('scroll',updateControls,{passive:true});
  window.addEventListener('resize',updateControls);
  updateControls();
});
