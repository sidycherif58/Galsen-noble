(()=>{
const themeStorageKey='galsen-noble-theme';
const themeRoot=document.documentElement;
let savedTheme='dark';

try{
  const storedTheme=window.localStorage.getItem(themeStorageKey);
  if(storedTheme==='light'||storedTheme==='dark') savedTheme=storedTheme;
}catch(error){
  console.error('Impossible de lire le thème enregistré.',error);
}

themeRoot.dataset.theme=savedTheme;

function updateThemeButtons(){
  const isLight=themeRoot.dataset.theme==='light';
  document.querySelectorAll('.theme-toggle').forEach(button=>{
    button.setAttribute('aria-pressed',String(isLight));
    button.setAttribute('aria-label',isLight?'Activer le mode sombre':'Activer le mode clair');
    button.title=isLight?'Activer le mode sombre':'Activer le mode clair';
  });
}

function setTheme(theme){
  themeRoot.dataset.theme=theme;
  updateThemeButtons();
  try{
    window.localStorage.setItem(themeStorageKey,theme);
  }catch(error){
    console.error('Impossible d’enregistrer le thème choisi.',error);
  }
}

function initializeThemeButtons(){
  updateThemeButtons();
  document.querySelectorAll('.theme-toggle').forEach(button=>{
    button.addEventListener('click',()=>{
      setTheme(themeRoot.dataset.theme==='light'?'dark':'light');
    });
  });
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',initializeThemeButtons,{once:true});
}else{
  initializeThemeButtons();
}
})();
