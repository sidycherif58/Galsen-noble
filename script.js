const header=document.querySelector('.site-header');
window.addEventListener('scroll',()=>header.classList.toggle('scrolled',window.scrollY>40));

const navigationLinks=[...document.querySelectorAll('.desktop-nav a[href^="#"],.mobile-menu a[href^="#"],.footer-links a[href^="#"]')];
const navigationSections=[...new Set(navigationLinks.map(link=>document.querySelector(link.getAttribute('href'))).filter(section=>section&&section.matches('section')))];
let navigationFrame=null;
function updateActiveNavigation(){
  navigationFrame=null;
  const marker=window.innerHeight*.35;
  const activeSection=navigationSections.find(section=>{
    const bounds=section.getBoundingClientRect();
    return bounds.top<=marker&&bounds.bottom>marker;
  });
  navigationLinks.forEach(link=>{
    if(activeSection&&link.getAttribute('href')==='#'+activeSection.id){
      link.setAttribute('aria-current','location');
    }else{
      link.removeAttribute('aria-current');
    }
  });
}
function scheduleActiveNavigation(){
  if(navigationFrame===null) navigationFrame=window.requestAnimationFrame(updateActiveNavigation);
}
window.addEventListener('scroll',scheduleActiveNavigation,{passive:true});
window.addEventListener('resize',scheduleActiveNavigation);
updateActiveNavigation();

const revealTargets=document.querySelectorAll('.manifesto-image,.manifesto-copy,.product-card,.story-content,.story-location,.lookbook-heading,.lookbook-controls,.lookbook-carousel,.final-content');
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){
  revealTargets.forEach(target=>target.classList.add('is-visible'));
}else{
  const revealObserver=new IntersectionObserver((entries,observer)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12,rootMargin:'0px 0px -30px 0px'});
  revealTargets.forEach((target,index)=>{
    target.classList.add('reveal-on-scroll');
    if(target.classList.contains('product-card')){
      target.style.setProperty('--reveal-delay',`${index%4*70}ms`);
    }
    revealObserver.observe(target);
  });
}

const menu=document.querySelector('.mobile-menu');
const menuButton=document.querySelector('.menu-btn');
function closeMenu(){
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Ouvrir le menu');
  menuButton.focus();
}
menuButton.addEventListener('click',()=>{
  menu.classList.add('open');
  menuButton.setAttribute('aria-expanded','true');
  menuButton.setAttribute('aria-label','Fermer le menu');
  document.querySelector('.close-menu').focus();
});
document.querySelector('.close-menu').addEventListener('click',closeMenu);
document.querySelectorAll('.mobile-menu a').forEach(a=>a.addEventListener('click',()=>{
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','Ouvrir le menu');
}));

const lookbookTrack=document.querySelector('.lookbook-track');
const lookbookPrevious=document.querySelector('.lookbook-prev');
const lookbookNext=document.querySelector('.lookbook-next');
const lookbookToggle=document.querySelector('.lookbook-toggle');
const lookbookCarousel=document.querySelector('.lookbook-carousel');
if(lookbookTrack&&lookbookPrevious&&lookbookNext&&lookbookToggle&&lookbookCarousel){
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const originalLooks=[...lookbookTrack.querySelectorAll('.look')];
  const clonedLooks=originalLooks.map(look=>{
    const clone=look.cloneNode(true);
    clone.setAttribute('aria-hidden','true');
    lookbookTrack.append(clone);
    return clone;
  });
  let userPaused=false;
  let pointerOverImages=false;
  let focusWithinCarousel=false;
  let autoplayFrame=null;
  let reducedMotionTimer=null;
  let lastFrameTime=null;
  const getCycleLength=()=>{
    const firstClone=clonedLooks[0];
    if(!firstClone) return 0;
    return firstClone.getBoundingClientRect().left-lookbookTrack.getBoundingClientRect().left+lookbookTrack.scrollLeft-lookbookTrack.clientLeft;
  };
  const normalizeLoopPosition=()=>{
    const cycleLength=getCycleLength();
    if(cycleLength>0&&lookbookTrack.scrollLeft>=cycleLength){
      const previousBehavior=lookbookTrack.style.scrollBehavior;
      lookbookTrack.style.scrollBehavior='auto';
      lookbookTrack.scrollLeft=Math.max(0,lookbookTrack.scrollLeft-cycleLength);
      lookbookTrack.style.scrollBehavior=previousBehavior;
    }
  };
  const updateLookbookControls=()=>{
    normalizeLoopPosition();
    lookbookPrevious.disabled=lookbookTrack.scrollLeft<=1;
    lookbookNext.disabled=originalLooks.length===0;
  };
  const scrollLookbook=direction=>{
    const firstLook=originalLooks[0];
    if(!firstLook) return;
    const gap=parseFloat(getComputedStyle(lookbookTrack).columnGap)||0;
    lookbookTrack.scrollBy({left:direction*(firstLook.getBoundingClientRect().width+gap),behavior:reducedMotion.matches?'auto':'smooth'});
  };
  const updateAutoplay=()=>{
    if(autoplayFrame!==null) window.cancelAnimationFrame(autoplayFrame);
    if(reducedMotionTimer!==null) window.clearInterval(reducedMotionTimer);
    autoplayFrame=null;
    reducedMotionTimer=null;
    lastFrameTime=null;
    const shouldPause=userPaused||pointerOverImages||focusWithinCarousel||document.hidden||originalLooks.length===0;
    if(shouldPause){
      lookbookTrack.style.scrollBehavior='auto';
      lookbookTrack.style.scrollSnapType='none';
      return;
    }
    if(reducedMotion.matches){
      lookbookTrack.style.scrollBehavior='';
      lookbookTrack.style.scrollSnapType='';
      reducedMotionTimer=window.setInterval(()=>scrollLookbook(1),500);
      return;
    }
    lookbookTrack.style.scrollBehavior='auto';
    lookbookTrack.style.scrollSnapType='none';
    const firstLook=originalLooks[0];
    const gap=parseFloat(getComputedStyle(lookbookTrack).columnGap)||0;
    const secondsPerLook=2.1;
    const speed=(firstLook.getBoundingClientRect().width+gap)/secondsPerLook;
    const animate=timestamp=>{
      if(userPaused||pointerOverImages||focusWithinCarousel||document.hidden){
        autoplayFrame=null;
        return;
      }
      if(lastFrameTime!==null){
        const elapsed=Math.min(timestamp-lastFrameTime,50);
        lookbookTrack.scrollLeft+=speed*elapsed/1000;
        normalizeLoopPosition();
      }
      lastFrameTime=timestamp;
      autoplayFrame=window.requestAnimationFrame(animate);
    };
    autoplayFrame=window.requestAnimationFrame(animate);
  };
  lookbookPrevious.addEventListener('click',()=>scrollLookbook(-1));
  lookbookNext.addEventListener('click',()=>scrollLookbook(1));
  lookbookToggle.addEventListener('click',()=>{
    userPaused=!userPaused;
    lookbookToggle.setAttribute('aria-pressed',String(userPaused));
    lookbookToggle.setAttribute('aria-label',userPaused?'Reprendre le défilement automatique':'Mettre en pause le défilement automatique');
    lookbookToggle.textContent=userPaused?'▶':'Ⅱ';
    updateAutoplay();
  });
  [...originalLooks,...clonedLooks].forEach(look=>{
    look.addEventListener('mouseenter',()=>{
      pointerOverImages=true;
      updateAutoplay();
    });
    look.addEventListener('mouseleave',()=>{
      pointerOverImages=false;
      updateAutoplay();
    });
  });
  lookbookCarousel.addEventListener('focusin',()=>{
    focusWithinCarousel=true;
    updateAutoplay();
  });
  lookbookCarousel.addEventListener('focusout',event=>{
    if(!lookbookCarousel.contains(event.relatedTarget)){
      focusWithinCarousel=false;
      updateAutoplay();
    }
  });
  lookbookTrack.addEventListener('scroll',updateLookbookControls,{passive:true});
  window.addEventListener('resize',()=>{
    updateLookbookControls();
    updateAutoplay();
  });
  document.addEventListener('visibilitychange',updateAutoplay);
  lookbookToggle.setAttribute('aria-pressed',String(userPaused));
  lookbookToggle.setAttribute('aria-label',userPaused?'Reprendre le défilement automatique':'Mettre en pause le défilement automatique');
  lookbookToggle.textContent=userPaused?'▶':'Ⅱ';
  updateLookbookControls();
  updateAutoplay();
}

const socialFeedback=document.querySelector('.footer-social-feedback');
document.querySelectorAll('.footer-social a[href="#"]').forEach(link=>{
  link.addEventListener('click',event=>{
    event.preventDefault();
    socialFeedback.textContent=`Le lien ${link.textContent.trim()} doit encore être configuré.`;
  });
});

const cursor=document.querySelector('.cursor');
if(cursor){
  window.addEventListener('mousemove',e=>{
    cursor.style.left=e.clientX+'px'; cursor.style.top=e.clientY+'px';
  });
}

const productDialog=document.querySelector('.product-dialog');
const dialogImage=productDialog.querySelector('.product-dialog-image');
const dialogTitle=productDialog.querySelector('#dialog-product-title');
const dialogColor=productDialog.querySelector('.product-dialog-color');
const dialogColorOptions=productDialog.querySelector('.product-dialog-color-options');
const dialogPrice=productDialog.querySelector('.product-dialog-price');
const dialogAvailability=productDialog.querySelector('.product-dialog-availability');
const dialogClose=productDialog.querySelector('.product-dialog-close');
const addToCartButton=productDialog.querySelector('.add-to-cart-btn');
let lastFocusedProduct=null;
let activeProduct=null;
const cartItems=[];
const productCatalogRecords=Object.freeze([
  Object.freeze({title:'Bonnet Galsen Noble',price:'5 000 FCFA',amount:5000,availability:'sold-out',colors:Object.freeze(['Noir','Blanc'])}),
  Object.freeze({title:'T-shirt Galsen Noble',price:'7 000 FCFA',amount:7000,availability:'sold-out',colors:Object.freeze(['Bleu','Blanc','Noir','Rose']),soldOutColors:Object.freeze(['Bleu','Blanc','Noir','Rose'])}),
  Object.freeze({title:'Sweat à capuche Galsen Noble',price:'8 000 FCFA',amount:8000,availability:'coming-soon',colors:Object.freeze(['Blanc','Noir','Rose','Gris'])}),
  Object.freeze({title:'Sac à dos Galsen Noble',price:'8 000 FCFA',amount:8000,availability:'coming-soon',colors:Object.freeze(['Blanc','Noir'])})
]);
const productCatalog=new WeakMap();
const productCards=[...document.querySelectorAll('.product-card')];
const availabilityLabels={
  'in-stock':'En stock',
  'sold-out':'Sold out',
  'coming-soon':'Bientôt disponible'
};
const isColorAvailable=(record,color)=>record.colors.includes(color)&&!(record.soldOutColors||[]).includes(color);
productCards.forEach((card,index)=>{
  const record=productCatalogRecords[index];
  if(!record){
    card.setAttribute('aria-disabled','true');
    console.error('Produit ignoré : aucun enregistrement correspondant dans le catalogue.');
    return;
  }
  const title=card.querySelector('.product-meta h3');
  const colors=card.querySelector('.product-meta p');
  const price=card.querySelector('.product-meta strong');
  const availability=card.querySelector('.product-visual .product-availability');
  if(!title||!colors||!price||!availability){
    card.setAttribute('aria-disabled','true');
    console.error(`Produit ignoré : éléments de catalogue manquants pour « ${record.title} ».`);
    return;
  }
  productCatalog.set(card,record);
  title.textContent=record.title;
  const soldOutColors=record.soldOutColors||[];
  const availableColors=record.colors.filter(color=>isColorAvailable(record,color));
  colors.textContent=availableColors.length&&soldOutColors.length
    ?`${availableColors.join(' / ')} disponible · Sold out : ${soldOutColors.join(' / ')}`
    :soldOutColors.length
      ?`Sold out : ${soldOutColors.join(' / ')}`
      :record.colors.join(' / ');
  price.textContent=record.price;
  card.dataset.availability=record.availability;
  const availabilityText=availableColors.length&&soldOutColors.length
    ?`Disponible : ${availableColors.join(', ')}`
    :availabilityLabels[record.availability];
  card.setAttribute('aria-label',`${record.title}, ${availabilityText}${record.availability==='in-stock'?`, ${record.price}`:''}`);
  availability.textContent=availabilityText;
  availability.className=`product-availability is-${record.availability}`;
});
if(productCards.length!==productCatalogRecords.length){
  console.error('Le nombre de fiches produit ne correspond pas au catalogue.');
}
const productColorSwatches={
  noir:'#171717',
  blanc:'#f5f5f5',
  vert:'#00853f',
  jaune:'#fdef42',
  rouge:'#e31b23',
  bleu:'#2456a4',
  rose:'#e56b8a',
  gris:'#888888',
  beige:'#c2aa82'
};

function openProduct(product){
  const record=productCatalog.get(product);
  const images=[...product.querySelectorAll('.product-visual img')];
  const gallery=product.querySelector('.product-image-track');
  const image=gallery&&images.length
    ?images[Math.min(images.length-1,Math.round(gallery.scrollLeft/gallery.clientWidth))]||images[0]
    :images[0];
  if(!record||!image||!availabilityLabels[record.availability]){
    console.error('Impossible d’ouvrir la fiche produit : informations manquantes.');
    return;
  }
  lastFocusedProduct=product;
  const availableColors=record.colors.filter(value=>productColorSwatches[value.toLocaleLowerCase('fr-FR')]&&isColorAvailable(record,value));
  const displayColors=record.colors.filter(value=>productColorSwatches[value.toLocaleLowerCase('fr-FR')]);
  const imageColor=image.dataset.color?image.dataset.color.toLocaleLowerCase('fr-FR'):'';
  const selectedColor=availableColors.find(value=>value.toLocaleLowerCase('fr-FR')===imageColor)||availableColors[0]||record.colors.join(' / ');
  const selectedImage=images.find(item=>item.dataset.color&&item.dataset.color.toLocaleLowerCase('fr-FR')===selectedColor.toLocaleLowerCase('fr-FR'))||image;
  activeProduct={record,image:selectedImage.src,alt:selectedImage.alt,images:images.map(item=>({src:item.src,alt:item.alt,color:item.dataset.color})),gallery,color:selectedColor};
  const selectedImageIndex=images.indexOf(selectedImage);
  if(gallery&&selectedImageIndex>=0){
    gallery.scrollTo({left:selectedImageIndex*gallery.clientWidth,behavior:'auto'});
  }
  dialogImage.src=selectedImage.src;
  dialogImage.alt=selectedImage.alt;
  dialogTitle.textContent=record.title;
  dialogColor.textContent=availableColors.length?`Couleur choisie : ${selectedColor}`:`Coloris épuisés : ${record.colors.join(' / ')}`;
  dialogColorOptions.replaceChildren();
  displayColors.forEach(value=>{
    const option=document.createElement('button');
    option.type='button';
    option.className='product-color-option';
    option.dataset.color=value;
    option.disabled=!isColorAvailable(record,value);
    option.setAttribute('aria-label',option.disabled?`${value}, Sold out`:value);
    option.setAttribute('aria-pressed',String(value===selectedColor));
    const swatch=document.createElement('span');
    swatch.className='product-color-swatch';
    swatch.style.backgroundColor=productColorSwatches[value.toLocaleLowerCase('fr-FR')];
    const label=document.createElement('span');
    label.textContent=option.disabled?`${value} · Sold out`:value;
    option.append(swatch,label);
    dialogColorOptions.append(option);
  });
  dialogPrice.textContent=record.price;
  dialogAvailability.textContent=availabilityLabels[record.availability];
  dialogAvailability.className=`product-dialog-availability product-availability is-${record.availability}`;
  addToCartButton.disabled=record.availability!=='in-stock'||!isColorAvailable(record,selectedColor);
  addToCartButton.textContent=record.availability==='in-stock'?'Ajouter au panier':availabilityLabels[record.availability];
  productDialog.classList.add('open');
  productDialog.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  dialogClose.focus();
}

dialogColorOptions.addEventListener('click',event=>{
  const option=event.target.closest('.product-color-option');
  if(!option||!activeProduct) return;
  if(!activeProduct.record.colors.includes(option.dataset.color)){
    console.error('Couleur ignorée : elle ne figure pas dans le catalogue produit.');
    return;
  }
  if(!isColorAvailable(activeProduct.record,option.dataset.color)){
    console.error('Couleur ignorée : cette variante est sold out.');
    return;
  }
  activeProduct.color=option.dataset.color;
  dialogColor.textContent=`Couleur choisie : ${activeProduct.color}`;
  const selectedImage=activeProduct.images.find(image=>image.color&&image.color.toLocaleLowerCase('fr-FR')===activeProduct.color.toLocaleLowerCase('fr-FR'));
  if(selectedImage){
    activeProduct.image=selectedImage.src;
    activeProduct.alt=selectedImage.alt;
    dialogImage.src=selectedImage.src;
    dialogImage.alt=selectedImage.alt;
    const selectedIndex=activeProduct.images.indexOf(selectedImage);
    if(activeProduct.gallery&&selectedIndex>=0){
      activeProduct.gallery.scrollTo({left:selectedIndex*activeProduct.gallery.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  }
  dialogColorOptions.querySelectorAll('.product-color-option').forEach(button=>{
    button.setAttribute('aria-pressed',String(button===option));
  });
  addToCartButton.disabled=activeProduct.record.availability!=='in-stock'||!isColorAvailable(activeProduct.record,activeProduct.color);
  addToCartButton.textContent=addToCartButton.disabled?availabilityLabels[activeProduct.record.availability]:'Ajouter au panier';
});

function closeProduct(){
  if(lastFocusedProduct) lastFocusedProduct.focus();
  productDialog.classList.remove('open');
  productDialog.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}

productCards.forEach(product=>{
  const imageTrack=product.querySelector('.product-image-track');
  if(imageTrack){
    const previous=product.querySelector('.product-gallery-prev');
    const next=product.querySelector('.product-gallery-next');
    const count=product.querySelector('.product-gallery-count');
    const updateGallery=()=>{
      const images=[...imageTrack.querySelectorAll('img')];
      const index=Math.min(images.length-1,Math.round(imageTrack.scrollLeft/imageTrack.clientWidth));
      if(count) count.textContent=`${index+1} / ${images.length}`;
      if(previous) previous.disabled=index===0;
      if(next) next.disabled=index===images.length-1;
    };
    const scrollGallery=direction=>{
      const images=[...imageTrack.querySelectorAll('img')];
      if(!images.length||!imageTrack.clientWidth) return;
      const currentIndex=Math.max(0,Math.min(images.length-1,Math.round(imageTrack.scrollLeft/imageTrack.clientWidth)));
      const nextIndex=Math.max(0,Math.min(images.length-1,currentIndex+direction));
      imageTrack.scrollTo({left:nextIndex*imageTrack.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    };
    previous.addEventListener('click',()=>scrollGallery(-1));
    next.addEventListener('click',()=>scrollGallery(1));
    imageTrack.addEventListener('scroll',updateGallery,{passive:true});
    window.addEventListener('resize',updateGallery);
    updateGallery();
  }
  product.addEventListener('click',event=>{
    if(event.target.closest('.product-gallery-controls')) return;
    openProduct(product);
  });
  product.addEventListener('keydown',event=>{
    if(event.target.closest('button')) return;
    if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      openProduct(product);
    }
  });
});

dialogClose.addEventListener('click',closeProduct);
productDialog.querySelector('[data-close-product]').addEventListener('click',closeProduct);
addToCartButton.addEventListener('click',()=>{
  if(!activeProduct||activeProduct.record.availability!=='in-stock'||!isColorAvailable(activeProduct.record,activeProduct.color)) return;
  cartItems.push({record:activeProduct.record,color:activeProduct.color});
  updateCartCount();
  closeProduct();
  openUtility('cart');
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&productDialog.classList.contains('open')) closeProduct();
  if(event.key==='Tab'&&productDialog.classList.contains('open')){
    const focusable=[...productDialog.querySelectorAll('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(element=>!element.hidden&&element.offsetParent!==null);
    if(!focusable.length) return;
    const first=focusable[0];
    const last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});

const utilityDialog=document.querySelector('.utility-dialog');
const utilityTitle=utilityDialog.querySelector('#utility-dialog-title');
const searchContent=utilityDialog.querySelector('.search-content');
const cartContent=utilityDialog.querySelector('.cart-content');
const searchInput=utilityDialog.querySelector('#product-search');
const searchResults=utilityDialog.querySelector('.search-results');
const cartItemsContainer=utilityDialog.querySelector('.cart-items');
const cartTotal=utilityDialog.querySelector('.cart-total');
const cartCheckout=utilityDialog.querySelector('.cart-checkout');
const whatsappNumber='221781656944';
const cartCount=document.querySelector('.cart-btn span');
const cartButton=document.querySelector('.cart-btn');
let lastUtilityTrigger=null;
let searchMatches=[];

function openUtility(type){
  lastUtilityTrigger=type==='search'?document.querySelector('.search-btn'):cartButton;
  const isSearch=type==='search';
  utilityTitle.textContent=isSearch?'Rechercher':'Votre panier';
  searchContent.hidden=!isSearch;
  cartContent.hidden=isSearch;
  utilityDialog.classList.add('open');
  utilityDialog.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  if(isSearch){
    searchInput.value='';
    renderSearchResults('');
    searchInput.focus();
  }else{
    renderCart();
    utilityDialog.querySelector('.utility-dialog-close').focus();
  }
}

function closeUtility(){
  if(lastUtilityTrigger) lastUtilityTrigger.focus();
  utilityDialog.classList.remove('open');
  utilityDialog.setAttribute('aria-hidden','true');
  document.body.style.overflow='';
}

function renderSearchResults(query){
  const products=[...document.querySelectorAll('.product-card')];
  const term=query.trim().toLocaleLowerCase('fr');
  searchMatches=products.filter(product=>product.textContent.toLocaleLowerCase('fr').includes(term));
  searchResults.replaceChildren();
  if(searchMatches.length===0){
    const empty=document.createElement('p');
    empty.textContent='Aucun produit trouvé.';
    searchResults.append(empty);
    return;
  }
  searchMatches.forEach((product,index)=>{
    const button=document.createElement('button');
    const image=product.querySelector('.product-visual img');
    const title=product.querySelector('.product-meta h3');
    const price=product.querySelector('.product-meta strong');
    if(!image||!title||!price) return;
    button.type='button';
    button.className='search-result';
    button.dataset.index=String(index);
    const thumbnail=document.createElement('img');
    thumbnail.src=image.src;
    thumbnail.alt='';
    const label=document.createElement('span');
    label.textContent=title.textContent+' — '+price.textContent;
    button.append(thumbnail,label);
    searchResults.append(button);
  });
}

function updateCartCount(){
  cartCount.textContent=String(cartItems.length);
  cartButton.setAttribute('aria-label',`Panier, ${cartItems.length} article${cartItems.length===1?'':'s'}`);
}

function renderCart(){
  const validItems=cartItems.filter(item=>productCatalogRecords.includes(item.record)&&item.record.availability==='in-stock'&&isColorAvailable(item.record,item.color));
  if(validItems.length!==cartItems.length){
    console.error('Des articles non valides ont été retirés du panier.');
    cartItems.splice(0,cartItems.length,...validItems);
    updateCartCount();
  }
  cartItemsContainer.replaceChildren();
  if(validItems.length===0){
    const empty=document.createElement('p');
    empty.textContent='Votre panier est vide.';
    cartItemsContainer.append(empty);
    cartTotal.textContent='';
    cartCheckout.hidden=true;
    return;
  }
  cartCheckout.hidden=false;
  validItems.forEach((item,index)=>{
    const row=document.createElement('div');
    row.className='cart-item';
    const label=document.createElement('span');
    label.textContent=`${item.record.title} (${item.color}) — ${item.record.price}`;
    const remove=document.createElement('button');
    remove.type='button';
    remove.textContent='Retirer';
    remove.setAttribute('aria-label',`Retirer ${item.record.title} du panier`);
    remove.addEventListener('click',()=>{
      cartItems.splice(index,1);
      updateCartCount();
      renderCart();
    });
    row.append(label,remove);
    cartItemsContainer.append(row);
  });
  const total=validItems.reduce((sum,item)=>sum+item.record.amount,0);
  cartTotal.textContent=`Total : ${total.toLocaleString('fr-FR')} FCFA`;
  const order=validItems.map(item=>`- ${item.record.title} (${item.color}) — ${item.record.price}`).join('\n');
  const message=`Bonjour Galsen Noble, je souhaite commander :\n${order}\n\nTotal : ${total.toLocaleString('fr-FR')} FCFA`;
  cartCheckout.href=`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

document.querySelector('.search-btn').addEventListener('click',()=>openUtility('search'));
cartButton.addEventListener('click',()=>openUtility('cart'));
searchInput.addEventListener('input',()=>renderSearchResults(searchInput.value));
searchResults.addEventListener('click',event=>{
  const button=event.target.closest('.search-result');
  if(!button) return;
  const product=searchMatches[Number(button.dataset.index)];
  if(!product) return;
  closeUtility();
  openProduct(product);
});
utilityDialog.querySelector('.utility-dialog-close').addEventListener('click',closeUtility);
utilityDialog.querySelector('[data-close-utility]').addEventListener('click',closeUtility);
cartCheckout.addEventListener('click',closeUtility);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&utilityDialog.classList.contains('open')) closeUtility();
  if(event.key==='Escape'&&menu.classList.contains('open')) closeMenu();
  if(event.key==='Tab'&&utilityDialog.classList.contains('open')){
    const focusable=[...utilityDialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>!element.hidden&&element.offsetParent!==null);
    if(!focusable.length) return;
    const first=focusable[0];
    const last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});
