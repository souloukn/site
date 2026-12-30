// Carte des missions, en relief. MapLibre GL JS 4.7.1 (BSD-3-Clause), chargé seulement quand la section approche.
(function(){
  var fig=document.querySelector('.relief'),liste=document.querySelector('.terrain ul');
  if(!fig||!liste||!('IntersectionObserver' in window))return;
  var ici=document.currentScript.src.replace(/missions\.js.*$/,'');
  var calme=matchMedia('(prefers-reduced-motion: reduce)').matches,petit=matchMedia('(max-width:900px)');

  fig.hidden=false; // visible avant le dessin, pour en mesurer la largeur

  // Lieux : ville principale du lieu de mission (WGS 84, GeoNames).
  var L={
    ndj:{n:'N’Djamena',c:[15.044,12.107]},guereda:{n:'Guéréda',c:[22.09,14.513]},guelendeng:{n:'Guélendeng',c:[15.55,10.918]},mongo:{n:'Mongo',c:[18.688,12.185]},
    bol:{n:'Bol',c:[14.715,13.459],lac:1},liwa:{n:'Liwa',c:[14.265,13.868],lac:1},baga:{n:'Baga Sola',c:[14.314,13.536],lac:1}};
  // Une couleur par métier, la même sur la carte, dans le graphique et dans la liste.
  var T={sig:{n:'SIG',c:'#2d6db4'},rec:{n:'Recensement',c:'#7a4fa3'},ens:{n:'Enseignement',c:'#2a8a68'},enq:{n:'Enquêtes',c:'#c8540a'}};
  // Missions, de la plus ancienne à la plus récente. fin absente : mission en cours.
  // l : lieux ; un lieu quitté ou rejoint en cours de mission porte ses propres dates.
  var M=[
    {id:'terre',t:'enq',nom:'Accès à la terre',debut:'2025-09-01',fin:'2025-09-30',l:['bol'],vue:{center:[14.7,13.5],zoom:7.7,bearing:-14}},
    {id:'migration',t:'enq',nom:'Migration forcée',debut:'2025-10-01',fin:'2025-10-31',l:['bol','liwa','baga'],vue:{center:[14.45,13.66],zoom:7.7,bearing:-14}},
    {id:'mongo',t:'ens',nom:'Cours à Mongo',debut:'2025-10-01',l:['mongo'],vue:{center:[18.55,12.55],zoom:6.6,bearing:-8}},
    {id:'zd',t:'rec',nom:'Recensement, zones',debut:'2026-01-01',fin:'2026-02-28',l:['ndj'],vue:{center:[15.2,12.3],zoom:7,bearing:-18}},
    {id:'mayo',t:'rec',nom:'Recensement, terrain',debut:'2026-06-20',fin:'2026-08-05',l:['guelendeng'],vue:{center:[15.6,11.2],zoom:6.9,bearing:-10}},
    {id:'onu',t:'sig',nom:'ONU-Habitat',debut:'2026-08-11',l:[{c:'guereda',debut:'2026-08-11',fin:'2026-10-25'},{c:'ndj',debut:'2026-10-26'}]}];
  // Les durées se comptent en jours, puis s'écrivent en mois, au demi-mois près.
  var jour=function(t){return Math.round(Date.UTC(+t.slice(0,4),+t.slice(5,7)-1,+t.slice(8,10))/864e5)},rang=function(t){return +t.slice(0,4)*12+ +t.slice(5,7)};
  var auj=new Date(),ce=Math.round(Date.UTC(auj.getFullYear(),auj.getMonth(),auj.getDate())/864e5);
  var jours=function(x){return Math.max(0,(x.fin?Math.min(jour(x.fin),ce):ce)-jour(x.debut)+1)},enmois=function(j){return Math.max(.5,Math.round(j/30.44*2)/2)};
  var dureede=function(j){return String(enmois(j)).replace('.',',')+' mois'};
  M.forEach(function(m){
    m.j=jours(m);
    m.l=m.l.map(function(x){return typeof x==='string'?{c:x,j:m.j}:{c:x.c,j:jours(x)}});
    m.li=liste.querySelector('[data-m="'+m.id+'"]');m.c=T[m.t].c;m.li.style.setProperty('--c',m.c);
    m.li.querySelector('.duree').textContent=dureede(m.j)+(m.fin?'':', en cours');
  });
  var pale=function(h,p){p=p||.3;return '#'+[1,3,5].map(function(i){return Math.round(parseInt(h.slice(i,i+2),16)*p+255*(1-p)).toString(16).padStart(2,'0')}).join('')};
  var ENS={center:[17.85,12.9],zoom:5.2,bearing:-8},INCL=52;

  // Graphique sous la carte : les mêmes missions, mois par mois. Une ligne par mission, dans l'ordre de la liste.
  var frise=fig.querySelector('.frise'),fait=frise.querySelector('p'),premier=Math.min.apply(null,M.map(function(m){return jour(m.debut)})),total=ce-premier+1,rang0=Math.min.apply(null,M.map(function(m){return rang(m.debut)})),nmois=Math.round(total/30.44);
  var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],COURT=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  var MOTS=['zéro','une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt'];
  var mot=function(n){return MOTS[n]||String(n)},place=function(n){return (100*n/total).toFixed(2)+'%'},bande;
  function elt(classe,texte,parent){var e=document.createElement('div');e.className=classe;if(texte)e.textContent=texte;if(parent)parent.appendChild(e);return e}
  function quand(m){
    var d=rang(m.debut)-1,f=m.fin&&rang(m.fin)-1,n=function(g,an){return MOIS[g%12]+(an?' '+Math.floor(g/12):'')},meme=f&&Math.floor(d/12)===Math.floor(f/12);
    if(!m.fin)return 'depuis '+n(d,1);
    if(d===f)return n(d,1);
    return f===d+1&&!(m.debut.slice(8)>'01'||m.fin.slice(8)<'28')?n(d,!meme)+' et '+n(f,1):'de '+n(d,!meme)+' à '+n(f,1);
  }
  var encours=M.filter(function(m){return !m.fin}).length,titre=mot(M.length)+' missions en '+mot(nmois)+' mois'+(encours?', dont '+mot(encours)+' en cours':'');
  titre=titre.charAt(0).toUpperCase()+titre.slice(1);
  (function(){
    var etroit=fig.clientWidth<520,large=(frise.clientWidth||600)*.72;
    var cles=elt('cles','',frise);
    Object.keys(T).forEach(function(t){var n=M.reduce(function(a,m){return a+(m.t===t?m.j:0)},0),e=elt('',T[t].n,cles);e.style.setProperty('--c',T[t].c);var b=document.createElement('b');b.textContent=dureede(n);e.appendChild(b)});
    var grille=elt('lignes','',frise),fond=elt('trame','',grille);bande=elt('bande','',fond);
    M.slice().reverse().forEach(function(m,i){
      var l=elt('ligne','',grille);m.rang=l;l.style.setProperty('--c',m.c);l.style.setProperty('--p',pale(m.c));l.style.setProperty('--i',M.length-1-i);elt('nom',m.nom,l);
      var p=elt('piste','',l),d=jour(m.debut)-premier,b=elt('barre'+(m.fin?'':' ouverte'),'',p);
      b.style.left=place(d);b.style.width=place(m.j);
      var part=m.j/total,v=elt('val',dureede(m.j)+(!m.fin&&part*large>125?', en cours':''),p);
      if(part>.25){v.classList.add('dedans');v.style.left=place(d)}else if((d+m.j)/total>.85)v.style.right=place(total-d);else v.style.left=place(d+m.j);
      l.addEventListener('click',function(){aller(m.id);montrer(m)});
      l.addEventListener('mouseenter',function(){dire(m)});l.addEventListener('mouseleave',function(){dire(null)});
    });
    var t=elt('piste','',elt('axe','',frise)),pas=nmois>30?12:etroit&&nmois>9?6:nmois>12?4:3;
    for(var i=0;i/nmois<(etroit?.6:.82);i+=pas){
      var g=rang0+i-1,ou=place(Math.round(Date.UTC(Math.floor(g/12),g%12,1)/864e5)-premier),e=elt('',COURT[g%12]+(i===0||Math.floor(g/12)!==Math.floor((g-pas)/12)?' '+Math.floor(g/12):''),t);e.style.left=ou;
      elt('trait','',fond).style.left=ou;
    }
    elt('auj','aujourd’hui',t);
    frise.setAttribute('role','img');
    frise.setAttribute('aria-label',titre+'. '+M.map(function(m){return m.nom+' : '+quand(m)+', '+dureede(m.j)}).join(' ; ')+'.');
    if(calme)frise.classList.add('pret');
    else{var v=new IntersectionObserver(function(x){if(x[0].isIntersecting){v.disconnect();frise.classList.add('pret')}},{threshold:.4});v.observe(frise)}
  })();
  // Au survol ou au choix d'une mission : ses dates en titre, et ses mois surlignés sur toutes les lignes.
  function dire(m){
    m=m||M.filter(function(x){return x.id===actif})[0];
    fait.textContent=m?m.nom+' : '+quand(m):titre;
    bande.style.opacity=m?1:0;if(m){bande.style.left=place(jour(m.debut)-premier);bande.style.width=place(m.j);bande.style.background=pale(m.c,.13)}
  }
  function montrer(m){m.li.scrollIntoView({behavior:calme?'auto':'smooth',block:petit.matches?'end':'center'})}

  var carte=null,actif=null,pousse=0,prevu=0,attente=0;
  function haute(){return fig.querySelector('.cadre-carte').clientHeight||400}
  function cadrage(v){
    var z=v.zoom;
    if(fig.clientWidth<520)z-=v===ENS?.85:.35;
    return {center:v===ENS&&fig.clientWidth<520?[17.75,12.9]:v.center,zoom:z,bearing:v.bearing,pitch:INCL,padding:{top:haute()*.2,bottom:0,left:0,right:0}};
  }
  // Une colonne par lieu, un étage par mission. Rayon et hauteur suivent le zoom : même lecture de près et de loin.
  function colonnes(){
    var z=carte.getZoom(),px=78271*Math.cos(13*Math.PI/180)/Math.pow(2,z),k=Math.pow(1.22,z-5.5),r=8*k*px/111320,h=Math.min(13,haute()/40)*k*px,vide=2.5*k*px,haut={},f=[];
    M.forEach(function(m,i){m.l.forEach(function(x){
      if(!x.j)return;
      var cle=x.c,c=L[cle].c,b=haut[cle]||0,q=Math.min(1,Math.max(0,pousse*1.8-i*.18));q=1-Math.pow(1-q,3);
      var t=b+x.j/30.44*h*q,co=[];
      for(var a=0;a<=40;a++){var g=(a%40)/40*2*Math.PI;co.push([c[0]+r*Math.cos(g)/Math.cos(c[1]*Math.PI/180),c[1]+r*Math.sin(g)])}
      if(q>0)f.push({type:'Feature',properties:{m:m.id,b:b,t:t,k:!actif||actif===m.id?m.c:pale(m.c)},geometry:{type:'Polygon',coordinates:[co]}});
      haut[cle]=t+vide;
    })});
    return {type:'FeatureCollection',features:f};
  }
  function dessiner(){if(!prevu)prevu=requestAnimationFrame(function(){prevu=0;var s=carte&&carte.getSource('col');if(s)s.setData(colonnes())})}
  function lever(){
    if(calme){pousse=1;dessiner();return}
    var t0;requestAnimationFrame(function pas(t){t0=t0||t;pousse=Math.min(1,(t-t0)/1900);dessiner();if(pousse<1)requestAnimationFrame(pas)});
  }
  function aller(id){
    actif=id;
    M.forEach(function(m){m.li.classList.toggle('vue',m.id===id);m.rang.classList.toggle('vue',m.id===id);m.li.querySelector('button').setAttribute('aria-pressed',m.id===id)});
    frise.classList.toggle('choix',!!id);dire(null);
    fig.querySelector('.tout').hidden=!id;
    if(!carte)return;
    var m=M.filter(function(x){return x.id===id})[0],v=cadrage(m&&m.vue||ENS);
    dessiner();
    if(calme)carte.jumpTo(v);else carte.flyTo(Object.assign({duration:1700,curve:1.2},v));
  }
  function bientot(id){clearTimeout(attente);attente=setTimeout(function(){if(id!==actif)aller(id)},180)}

  function etiquettes(){
    marque(L.ndj.n,L.ndj.c,'','right',[-14,-6],['ndj']);marque(L.guelendeng.n,L.guelendeng.c,'',fig.clientWidth<520?'top':'left',fig.clientWidth<520?[0,10]:[16,-6],['guelendeng']);marque(L.mongo.n,L.mongo.c,'',fig.clientWidth<520?'top':'left',fig.clientWidth<520?[14,12]:[16,-6],['mongo']);marque(L.guereda.n,L.guereda.c,'','top',[0,12],['guereda']);
    marque(L.bol.n,L.bol.c,'pres','left',[17,-6],['bol']);marque(L.liwa.n,L.liwa.c,'pres','right',[-17,-6],['liwa']);marque(L.baga.n,L.baga.c,'pres','right',[-17,-6],['baga']);
    marque('Province du Lac',[14.45,13.87],'loin','bottom',[0,-26],['bol']);
    function niveau(){fig.classList.toggle('zoome',carte.getZoom()>6.9)}
    carte.on('zoom',niveau);niveau();
  }
  function marque(texte,c,classe,ancre,ecart,cles){
    var n=0;M.forEach(function(m){m.l.forEach(function(x){if(cles.indexOf(x.c)>=0)n+=x.j})});
    var e=document.createElement('div');e.className='lieu-carte '+classe;e.textContent=texte;
    var d=document.createElement('span');d.textContent=dureede(n);e.appendChild(d);
    new maplibregl.Marker({element:e,anchor:ancre,offset:ecart}).setLngLat(c).addTo(carte);
  }
  function creer(){
    try{
      carte=new maplibregl.Map(Object.assign({container:fig.querySelector('.fond-carte'),attributionControl:false,cooperativeGestures:true,maxPitch:65,minZoom:3.5,maxZoom:11,
        locale:{'Map.Title':'Carte en relief des missions','NavigationControl.ZoomIn':'Zoomer','NavigationControl.ZoomOut':'Dézoomer','AttributionControl.ToggleAttribution':'Sources de la carte',
          'CooperativeGesturesHandler.WindowsHelpText':'Ctrl + molette pour zoomer la carte','CooperativeGesturesHandler.MacHelpText':'⌘ + molette pour zoomer la carte','CooperativeGesturesHandler.MobileHelpText':'Deux doigts pour déplacer la carte'},
        style:{version:8,light:{anchor:'viewport',position:[1.4,210,35],intensity:.22},
          sources:{pays:{type:'geojson',data:PAYS},col:{type:'geojson',data:{type:'FeatureCollection',features:[]}},
            osm:{type:'raster',tileSize:256,maxzoom:19,tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],attribution:'<a href="https://www.openstreetmap.org/copyright">© les contributeurs d’OpenStreetMap</a>. Lieux : GeoNames.'}},
          layers:[{id:'fond',type:'background',paint:{'background-color':'#dfe6ea'}},
            {id:'terre',type:'fill',source:'pays',paint:{'fill-color':'#f3f2ea'}},
            {id:'osm',type:'raster',source:'osm',paint:{'raster-saturation':-.25}},
            {id:'voisins',type:'fill',source:'pays',filter:['!',['get','t']],paint:{'fill-color':'#eff2ec','fill-opacity':['interpolate',['linear'],['zoom'],6,.55,7.2,0]}},
            {id:'trait',type:'line',source:'pays',filter:['get','t'],paint:{'line-color':'#15283c','line-width':1.4,'line-opacity':['interpolate',['linear'],['zoom'],6,.8,7.4,.45]}},
            {id:'col',type:'fill-extrusion',source:'col',paint:{'fill-extrusion-color':['get','k'],'fill-extrusion-base':['get','b'],'fill-extrusion-height':['get','t'],'fill-extrusion-opacity':1}}]}},cadrage(ENS)));
    }catch(e){fig.classList.add('sans-carte');return}
    carte.on('error',function(){});
    carte.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
    carte.addControl(new maplibregl.AttributionControl({compact:false}),'bottom-right');
    carte.on('zoom',dessiner);
    // OpenStreetMap dessine déjà les frontières : notre tracé d'attente s'efface dès que ses tuiles arrivent.
    carte.on('data',function venu(e){
      if(e.sourceId!=='osm'||!e.tile||e.tile.state!=='loaded')return;
      carte.off('data',venu);['trait','voisins'].forEach(function(c){carte.setLayoutProperty(c,'visibility','none')});
    });
    // Dès que le style est lu, sans attendre le fond de carte : sur un réseau lent, les colonnes sont déjà là.
    carte.once('style.load',function(){
      etiquettes();if(actif)aller(actif);
      // Les colonnes montent quand la carte est vraiment à l'écran.
      var v=new IntersectionObserver(function(x){if(x[0].isIntersecting){v.disconnect();lever()}},{threshold:.3});v.observe(fig);
    });
    carte.on('click','col',function(e){
      var id=e.features[0].properties.m;aller(id);
      M.forEach(function(m){if(m.id===id)montrer(m)});
    });
    carte.on('mousemove','col',function(e){carte.getCanvas().style.cursor='pointer';var id=e.features[0].properties.m;dire(M.filter(function(m){return m.id===id})[0])});
    carte.on('mouseleave','col',function(){carte.getCanvas().style.cursor='';dire(null)});
  }
  function charger(){
    var c=document.createElement('link');c.rel='stylesheet';c.href=ici+'maplibre-gl.css';document.head.appendChild(c);
    var s=document.createElement('script');s.src=ici+'maplibre-gl.js';s.onload=creer;s.onerror=function(){fig.classList.add('sans-carte')};document.head.appendChild(s);
  }

  // Sans WebGL, le graphique et la liste restent : ils disent tout.
  var relief=false;
  try{var toile=document.createElement('canvas');relief=!!(toile.getContext('webgl2')||toile.getContext('webgl'))}catch(e){}
  if(!relief)fig.classList.add('sans-carte');
  var o=new IntersectionObserver(function(x){if(x[0].isIntersecting){o.disconnect();if(relief)charger()}},{rootMargin:'700px 0px'});o.observe(fig);
  // La mission lue au milieu de l'écran commande la carte.
  var vus=new Set(),suivi;
  function suivre(){
    if(suivi)suivi.disconnect();vus.clear();
    suivi=new IntersectionObserver(function(x){
      x.forEach(function(e){var id=e.target.dataset.m;e.isIntersecting?vus.add(id):vus.delete(id)});
      var p=[].map.call(liste.children,function(li){return li.dataset.m}).filter(function(id){return vus.has(id)})[0];
      if(p)bientot(p);else if(liste.getBoundingClientRect().top>innerHeight*.5)bientot(null);
    },{rootMargin:petit.matches?'-62% 0px -34% 0px':'-48% 0px -48% 0px'});
    M.forEach(function(m){suivi.observe(m.li)});
  }
  dire(null);suivre();petit.addEventListener('change',suivre);
  M.forEach(function(m){m.li.querySelector('button').addEventListener('click',function(){aller(m.id)})});
  fig.querySelector('.tout').addEventListener('click',function(){aller(null)});
  var PAYS={"type":"FeatureCollection","features":[{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[24.98,27.0],[24.98,20.0],[23.98,20.0],[23.98,19.5],[15.99,23.44],[14.22,22.62],[13.48,23.18],[11.97,23.52],[11.54,24.3],[10.7,24.56],[10.41,24.47],[10.24,24.6],[10.19,24.75],[10.03,24.86],[10.01,25.33],[9.38,26.17],[9.48,26.35],[9.85,26.52],[9.91,26.84],[9.84,26.9],[9.81,27.0],[24.98,27.0]]]]}},{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[22.86,10.89],[23.01,10.69],[23.29,10.44],[23.64,9.86],[23.67,9.69],[23.61,9.54],[23.63,9.28],[23.55,9.19],[23.47,9.17],[23.44,9.02],[23.48,8.96],[23.57,8.97],[23.48,8.78],[23.51,8.71],[24.22,8.69],[24.25,8.58],[24.14,8.44],[24.15,8.32],[24.33,8.25],[24.43,8.27],[24.51,8.21],[24.8,8.18],[25.06,7.9],[25.22,7.86],[25.28,7.66],[25.17,7.58],[25.19,7.5],[25.36,7.34],[26.03,7.0],[26.09,6.83],[26.38,6.65],[26.27,6.47],[26.29,6.39],[26.51,6.21],[26.42,6.07],[26.48,6.1],[26.54,6.03],[26.78,5.98],[26.82,5.89],[27.12,5.77],[27.22,5.59],[27.26,5.58],[27.22,5.43],[27.26,5.26],[27.44,5.07],[27.07,5.2],[26.87,5.04],[26.74,5.09],[26.5,5.05],[26.39,5.15],[26.23,5.18],[26.2,5.24],[26.13,5.26],[26.03,5.19],[25.97,5.23],[25.91,5.17],[25.54,5.38],[25.36,5.31],[25.31,5.19],[25.35,5.14],[25.31,5.03],[25.13,5.02],[25.08,4.95],[24.96,4.99],[24.73,4.92],[24.65,4.93],[24.67,4.96],[24.51,5.09],[24.46,5.11],[24.43,5.07],[24.4,5.12],[24.36,5.06],[24.4,5.04],[24.3,5.0],[24.26,4.93],[24.21,4.96],[24.15,4.9],[23.95,4.87],[23.95,4.82],[23.82,4.82],[23.59,4.73],[23.45,4.66],[23.41,4.59],[23.26,4.64],[23.17,4.74],[23.1,4.71],[23.02,4.75],[22.98,4.83],[22.9,4.82],[22.85,4.71],[22.79,4.72],[22.72,4.63],[22.69,4.49],[22.59,4.47],[22.61,4.37],[22.51,4.19],[22.3,4.13],[21.74,4.29],[21.54,4.24],[21.29,4.33],[21.21,4.29],[21.08,4.4],[20.87,4.45],[20.58,4.42],[20.45,4.53],[20.46,4.62],[20.34,4.77],[19.89,5.0],[19.82,5.1],[19.57,5.16],[19.41,5.13],[19.08,4.91],[18.75,4.4],[18.58,4.37],[18.54,4.33],[18.65,4.05],[18.59,3.71],[18.63,3.48],[18.57,3.49],[18.47,3.63],[18.38,3.57],[18.25,3.57],[18.18,3.48],[18.08,3.56],[17.84,3.54],[17.79,3.62],[17.59,3.63],[17.46,3.71],[17.33,3.62],[17.01,3.54],[16.64,3.53],[16.57,3.46],[16.47,3.16],[16.48,2.84],[16.18,2.25],[16.09,2.51],[16.11,2.7],[16.06,2.71],[16.1,2.84],[16.06,2.94],[15.98,2.98],[15.91,3.1],[15.79,3.11],[15.08,3.89],[15.03,4.03],[15.19,4.06],[15.09,4.12],[14.99,4.41],[14.72,4.62],[14.66,5.16],[14.52,5.29],[14.62,5.5],[14.62,5.86],[14.58,5.92],[14.47,5.92],[14.39,6.04],[14.53,6.19],[14.77,6.32],[14.93,6.71],[15.03,6.78],[15.19,7.09],[15.22,7.25],[15.43,7.39],[15.48,7.52],[15.67,7.52],[15.76,7.46],[15.93,7.49],[16.04,7.58],[16.37,7.67],[16.39,7.78],[16.55,7.87],[16.61,7.68],[16.78,7.54],[16.88,7.63],[17.1,7.68],[17.25,7.82],[17.64,7.99],[17.86,7.96],[18.07,8.02],[18.59,8.05],[18.64,8.18],[18.81,8.28],[19.12,8.68],[18.87,8.85],[19.02,8.99],[19.89,9.05],[20.11,9.15],[20.15,9.12],[20.44,9.14],[20.54,9.32],[20.67,9.3],[20.65,9.34],[20.83,9.42],[20.84,9.48],[20.98,9.6],[21.02,9.75],[21.11,9.77],[21.26,9.98],[21.37,9.97],[21.51,10.2],[21.66,10.23],[21.72,10.3],[21.75,10.41],[21.71,10.53],[21.72,10.64],[22.0,10.74],[22.05,10.84],[22.18,10.82],[22.25,10.92],[22.45,11.0],[22.72,10.96],[22.86,10.89]]]]}},{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[22.86,10.89],[22.96,11.21],[22.91,11.4],[22.77,11.4],[22.54,11.63],[22.61,12.07],[22.46,12.03],[22.48,12.16],[22.37,12.46],[22.45,12.61],[22.2,12.74],[22.11,12.65],[21.94,12.64],[21.81,12.79],[21.96,13.1],[22.14,13.19],[22.27,13.33],[22.2,13.58],[22.07,13.78],[22.21,13.96],[22.55,14.14],[22.53,14.22],[22.43,14.26],[22.42,14.47],[22.36,14.54],[22.47,14.63],[22.68,14.69],[22.66,14.86],[22.96,15.2],[22.98,15.37],[22.91,15.54],[23.09,15.7],[23.32,15.68],[23.59,15.75],[23.95,15.69],[23.98,15.72],[23.98,20.0],[24.98,20.0],[24.98,22.0],[31.0,21.99],[31.0,9.76],[30.77,9.72],[30.48,9.97],[30.01,10.27],[29.62,10.06],[29.61,9.91],[29.48,9.76],[29.13,9.67],[28.91,9.53],[28.83,9.43],[28.84,9.32],[28.05,9.33],[27.9,9.6],[27.08,9.61],[26.63,9.48],[26.18,9.96],[25.91,10.18],[25.89,10.35],[25.83,10.42],[25.07,10.27],[24.98,9.97],[24.8,9.82],[24.79,9.52],[24.68,9.37],[24.55,8.88],[24.38,8.84],[24.17,8.69],[23.6,8.73],[23.53,8.7],[23.48,8.78],[23.57,8.97],[23.48,8.96],[23.44,9.02],[23.47,9.17],[23.55,9.19],[23.63,9.28],[23.61,9.54],[23.67,9.69],[23.64,9.86],[23.29,10.44],[23.01,10.69],[22.86,10.89]]]]}},{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[4.09,13.0],[4.13,13.47],[4.25,13.49],[4.51,13.69],[4.86,13.77],[4.93,13.73],[5.23,13.74],[5.37,13.86],[5.52,13.88],[6.14,13.64],[6.23,13.68],[6.37,13.63],[6.94,13.0],[7.07,13.0],[7.2,13.12],[7.39,13.11],[7.82,13.35],[8.11,13.3],[8.41,13.07],[8.53,13.06],[8.68,12.92],[8.94,12.85],[9.59,12.8],[9.93,13.15],[10.12,13.25],[10.67,13.38],[11.44,13.36],[11.85,13.25],[12.06,13.12],[12.47,13.06],[12.56,13.24],[12.81,13.37],[12.87,13.46],[12.84,13.49],[13.23,13.55],[13.33,13.71],[13.61,13.7],[14.06,13.08],[14.19,12.37],[14.49,12.34],[14.61,12.18],[14.67,12.18],[14.54,11.71],[14.63,11.58],[14.59,11.5],[14.17,11.24],[13.98,11.28],[13.75,11.02],[13.74,10.93],[13.54,10.62],[13.43,10.15],[13.23,10.05],[13.21,9.87],[13.26,9.8],[13.2,9.54],[12.98,9.47],[12.86,9.38],[12.9,9.26],[12.82,9.1],[12.77,8.76],[12.71,8.75],[12.66,8.66],[12.56,8.61],[12.37,8.61],[12.4,8.5],[12.23,8.39],[12.19,7.96],[12.02,7.72],[12.02,7.58],[11.74,7.26],[11.87,7.08],[11.56,6.88],[11.53,6.65],[11.42,6.57],[11.37,6.46],[11.11,6.43],[11.04,6.74],[10.91,6.78],[10.83,6.95],[10.62,7.04],[10.58,7.13],[10.5,6.87],[10.21,6.88],[10.14,7.01],[9.87,6.79],[9.79,6.79],[9.69,6.53],[9.6,6.52],[9.34,6.31],[8.98,5.9],[8.86,5.85],[8.82,5.7],[8.9,5.6],[8.84,5.49],[8.8,5.16],[8.6,4.88],[8.61,4.83],[8.55,4.8],[8.53,4.71],[8.41,4.75],[8.42,4.85],[8.36,4.8],[8.18,4.99],[8.35,4.65],[8.29,4.55],[8.03,4.56],[7.7,4.5],[7.56,4.53],[7.54,4.71],[7.5,4.57],[7.28,4.6],[7.27,4.56],[7.33,4.53],[7.28,4.5],[7.07,4.76],[7.18,4.52],[7.11,4.45],[7.08,4.5],[7.04,4.44],[7.0,4.58],[7.04,4.64],[6.96,4.73],[6.99,4.61],[6.9,4.68],[6.93,4.57],[6.98,4.58],[7.02,4.4],[6.97,4.37],[6.87,4.4],[6.79,4.82],[6.72,4.83],[6.83,4.6],[6.8,4.56],[6.87,4.36],[6.72,4.35],[6.74,4.61],[6.7,4.42],[6.65,4.51],[6.69,4.34],[6.61,4.34],[6.6,4.48],[6.55,4.5],[6.59,4.45],[6.57,4.33],[6.43,4.35],[6.27,4.29],[6.25,4.32],[6.33,4.44],[6.26,4.4],[6.24,4.5],[6.25,4.41],[6.2,4.44],[6.22,4.3],[6.11,4.27],[6.09,4.41],[6.04,4.41],[6.06,4.3],[6.0,4.32],[5.99,4.42],[5.96,4.33],[5.89,4.37],[5.87,4.44],[5.78,4.46],[5.59,4.64],[5.48,4.85],[5.51,4.83],[5.39,5.13],[5.48,5.09],[5.45,5.15],[5.5,5.14],[5.45,5.19],[5.37,5.16],[5.34,5.34],[5.58,5.38],[5.53,5.48],[5.61,5.5],[5.64,5.54],[5.52,5.5],[5.48,5.41],[5.42,5.44],[5.43,5.4],[5.26,5.44],[5.2,5.5],[5.22,5.58],[5.39,5.56],[5.44,5.63],[5.51,5.59],[5.45,5.66],[5.33,5.61],[5.34,5.72],[5.28,5.62],[5.18,5.58],[5.13,5.63],[5.1,5.79],[5.15,5.78],[5.29,5.91],[5.04,5.77],[4.89,6.01],[4.51,6.31],[4.0,6.42],[4.0,12.86],[4.09,13.0]]]]}},{"type":"Feature","properties":{"t":true},"geometry":{"type":"MultiPolygon","coordinates":[[[[14.065,13.078],[13.607,13.704],[13.449,14.38],[13.449,14.439],[13.482,14.484],[13.544,14.511],[13.624,14.521],[13.658,14.549],[13.667,14.586],[13.66,14.624],[13.645,14.644],[13.71,14.705],[13.764,14.719],[13.772,14.763],[13.755,14.847],[13.834,15.02],[14.369,15.75],[15.466,16.895],[15.736,19.904],[15.767,19.982],[15.97,20.336],[15.954,20.375],[15.669,20.672],[15.57,20.752],[15.544,20.799],[15.536,20.844],[15.544,20.89],[15.569,20.929],[15.609,20.951],[15.301,21.401],[15.267,21.441],[15.185,21.491],[15.172,21.993],[14.98,22.996],[15.965,23.442],[15.985,23.445],[23.981,19.496],[23.984,15.721],[23.973,15.691],[23.946,15.692],[23.829,15.731],[23.708,15.749],[23.593,15.749],[23.527,15.735],[23.396,15.688],[23.321,15.681],[23.167,15.713],[23.095,15.704],[23.068,15.687],[23.005,15.611],[22.926,15.564],[22.907,15.541],[22.9,15.51],[22.907,15.481],[22.966,15.405],[22.976,15.374],[22.958,15.202],[22.906,15.113],[22.849,15.088],[22.739,14.98],[22.715,14.899],[22.659,14.857],[22.651,14.816],[22.659,14.761],[22.68,14.712],[22.677,14.689],[22.465,14.629],[22.382,14.579],[22.364,14.544],[22.386,14.507],[22.425,14.47],[22.439,14.363],[22.451,14.346],[22.418,14.306],[22.429,14.265],[22.458,14.241],[22.532,14.221],[22.548,14.169],[22.546,14.14],[22.531,14.123],[22.459,14.096],[22.402,14.049],[22.215,13.957],[22.075,13.78],[22.074,13.771],[22.113,13.73],[22.114,13.677],[22.132,13.639],[22.196,13.58],[22.211,13.542],[22.216,13.465],[22.276,13.376],[22.268,13.335],[22.14,13.194],[22.016,13.14],[21.964,13.098],[21.853,12.906],[21.809,12.794],[21.88,12.676],[21.936,12.64],[22.02,12.631],[22.106,12.65],[22.144,12.671],[22.205,12.743],[22.33,12.661],[22.432,12.624],[22.446,12.611],[22.396,12.496],[22.373,12.463],[22.408,12.4],[22.484,12.165],[22.458,12.03],[22.546,12.064],[22.586,12.071],[22.599,12.063],[22.607,12.078],[22.612,12.073],[22.537,11.681],[22.542,11.633],[22.592,11.544],[22.628,11.51],[22.743,11.466],[22.769,11.442],[22.772,11.403],[22.9,11.408],[22.915,11.396],[22.954,11.251],[22.956,11.209],[22.929,11.138],[22.922,11.087],[22.9,11.06],[22.861,10.919],[22.806,10.925],[22.683,10.974],[22.638,10.974],[22.601,10.988],[22.535,10.981],[22.512,11.001],[22.503,10.992],[22.447,10.998],[22.407,10.963],[22.319,10.939],[22.276,10.909],[22.253,10.915],[22.201,10.869],[22.176,10.816],[22.148,10.831],[22.049,10.837],[22.029,10.829],[22.018,10.81],[22.005,10.776],[22.015,10.755],[22.004,10.743],[21.926,10.72],[21.864,10.668],[21.823,10.679],[21.723,10.637],[21.705,10.572],[21.705,10.532],[21.717,10.477],[21.744,10.439],[21.751,10.412],[21.72,10.361],[21.719,10.297],[21.689,10.289],[21.656,10.234],[21.579,10.212],[21.545,10.22],[21.513,10.201],[21.485,10.164],[21.433,10.046],[21.374,9.973],[21.34,9.96],[21.271,9.987],[21.257,9.976],[21.206,9.917],[21.195,9.887],[21.132,9.849],[21.105,9.774],[21.066,9.754],[21.043,9.767],[21.02,9.748],[21.0,9.697],[20.996,9.648],[20.976,9.631],[20.983,9.604],[20.962,9.607],[20.956,9.589],[20.925,9.57],[20.874,9.502],[20.841,9.484],[20.826,9.418],[20.802,9.426],[20.777,9.408],[20.758,9.377],[20.75,9.385],[20.655,9.343],[20.668,9.302],[20.572,9.308],[20.542,9.322],[20.534,9.29],[20.496,9.271],[20.513,9.224],[20.507,9.213],[20.482,9.205],[20.435,9.138],[20.412,9.142],[20.359,9.116],[20.257,9.116],[20.213,9.145],[20.155,9.116],[20.138,9.122],[20.11,9.151],[20.101,9.148],[20.099,9.131],[20.061,9.134],[20.031,9.11],[20.024,9.09],[20.007,9.11],[19.993,9.085],[19.969,9.083],[19.929,9.063],[19.914,9.069],[19.889,9.046],[19.785,9.049],[19.7,9.021],[19.64,9.014],[19.614,9.032],[19.521,9.009],[19.421,9.017],[19.369,9.0],[19.305,9.021],[19.295,9.01],[19.253,9.028],[19.192,9.02],[19.169,9.002],[19.101,9.015],[19.022,8.985],[18.972,8.938],[18.923,8.918],[18.918,8.899],[18.893,8.898],[18.87,8.864],[18.87,8.849],[18.887,8.836],[18.903,8.845],[18.917,8.805],[18.929,8.797],[19.049,8.746],[19.124,8.675],[19.061,8.626],[19.02,8.546],[18.921,8.432],[18.901,8.389],[18.855,8.34],[18.813,8.276],[18.774,8.249],[18.673,8.208],[18.639,8.178],[18.619,8.139],[18.618,8.09],[18.589,8.048],[18.508,8.031],[18.07,8.019],[17.859,7.96],[17.64,7.985],[17.621,7.979],[17.6,7.95],[17.581,7.941],[17.504,7.926],[17.466,7.884],[17.419,7.898],[17.386,7.87],[17.251,7.823],[17.221,7.798],[17.211,7.768],[17.189,7.764],[17.102,7.678],[17.059,7.697],[17.039,7.662],[16.998,7.667],[16.982,7.649],[16.881,7.633],[16.855,7.611],[16.847,7.592],[16.854,7.567],[16.837,7.567],[16.806,7.544],[16.782,7.541],[16.769,7.55],[16.71,7.628],[16.614,7.68],[16.613,7.748],[16.549,7.795],[16.549,7.87],[16.492,7.849],[16.451,7.792],[16.407,7.796],[16.392,7.784],[16.387,7.695],[16.371,7.673],[16.283,7.66],[16.207,7.614],[16.043,7.584],[15.976,7.515],[15.925,7.488],[15.758,7.456],[15.72,7.469],[15.669,7.516],[15.552,7.51],[15.481,7.523],[15.522,7.576],[15.549,7.631],[15.562,7.69],[15.563,7.792],[15.488,7.805],[15.441,7.839],[15.407,7.922],[15.345,8.136],[15.184,8.479],[15.111,8.555],[15.052,8.644],[15.031,8.659],[14.955,8.676],[14.94,8.73],[14.899,8.774],[14.846,8.811],[14.794,8.814],[14.35,9.168],[14.321,9.243],[14.036,9.569],[13.948,9.638],[13.946,9.653],[14.007,9.739],[14.088,9.81],[14.12,9.852],[14.182,9.978],[14.44,9.995],[14.732,9.924],[14.773,9.922],[14.898,9.96],[15.033,9.943],[15.061,9.949],[15.101,9.979],[15.155,9.987],[15.215,9.984],[15.383,9.93],[15.439,9.932],[15.681,9.991],[15.638,10.03],[15.536,10.081],[15.476,10.133],[15.439,10.185],[15.301,10.312],[15.284,10.349],[15.278,10.394],[15.241,10.433],[15.218,10.487],[15.144,10.516],[15.132,10.541],[15.15,10.623],[15.066,10.793],[15.063,10.831],[15.079,10.898],[15.035,10.995],[15.021,11.183],[15.033,11.26],[15.063,11.31],[15.049,11.337],[15.061,11.416],[15.076,11.453],[15.122,11.503],[15.136,11.531],[15.124,11.563],[15.085,11.616],[15.067,11.681],[15.076,11.721],[15.097,11.728],[15.084,11.748],[15.111,11.783],[15.08,11.851],[15.051,11.862],[15.044,11.877],[15.042,11.902],[15.063,11.927],[15.048,11.963],[15.081,11.972],[15.049,12.012],[15.053,12.038],[15.041,12.056],[15.049,12.085],[15.012,12.109],[14.965,12.092],[14.898,12.153],[14.895,12.167],[14.912,12.18],[14.898,12.207],[14.908,12.327],[14.877,12.447],[14.85,12.457],[14.864,12.495],[14.831,12.618],[14.819,12.639],[14.769,12.633],[14.752,12.669],[14.734,12.68],[14.714,12.653],[14.702,12.669],[14.717,12.702],[14.71,12.718],[14.694,12.724],[14.664,12.716],[14.624,12.742],[14.618,12.759],[14.604,12.761],[14.575,12.745],[14.569,12.769],[14.555,12.767],[14.549,12.818],[14.49,12.874],[14.506,12.932],[14.505,12.969],[14.435,13.07],[14.418,13.081],[14.065,13.078]]]]}},{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[11.32,2.17],[9.99,2.17],[9.81,2.26],[9.88,2.88],[9.96,3.05],[9.93,3.27],[9.64,3.54],[9.82,3.63],[9.63,3.6],[9.55,3.82],[9.62,3.75],[9.66,3.75],[9.59,3.81],[9.62,3.87],[9.74,3.82],[9.75,3.86],[9.68,3.91],[9.76,3.96],[9.62,3.96],[9.75,4.14],[9.58,4.01],[9.48,4.11],[9.45,4.08],[9.53,3.99],[9.44,4.03],[9.48,3.92],[9.34,3.92],[9.3,3.96],[9.33,4.03],[9.21,3.96],[9.2,4.02],[8.97,4.1],[8.99,4.22],[8.89,4.46],[8.94,4.55],[8.9,4.52],[8.85,4.64],[8.87,4.54],[8.8,4.6],[8.79,4.54],[8.72,4.58],[8.66,4.74],[8.72,4.51],[8.58,4.49],[8.59,4.53],[8.51,4.53],[8.6,4.88],[8.8,5.16],[8.84,5.49],[8.9,5.6],[8.82,5.7],[8.86,5.75],[8.85,5.83],[8.92,5.9],[8.98,5.9],[9.34,6.31],[9.6,6.52],[9.69,6.53],[9.79,6.79],[9.87,6.79],[10.14,7.01],[10.21,6.88],[10.5,6.87],[10.58,7.13],[10.62,7.04],[10.83,6.95],[10.91,6.78],[11.04,6.74],[11.1,6.45],[11.26,6.43],[11.37,6.46],[11.42,6.57],[11.53,6.65],[11.56,6.88],[11.87,7.08],[11.74,7.26],[12.02,7.58],[12.02,7.72],[12.19,7.96],[12.23,8.39],[12.4,8.5],[12.37,8.61],[12.56,8.61],[12.79,8.79],[12.82,9.1],[12.9,9.26],[12.86,9.38],[12.98,9.47],[13.2,9.54],[13.26,9.8],[13.21,9.87],[13.23,10.05],[13.43,10.15],[13.54,10.62],[13.74,10.93],[13.75,11.02],[13.98,11.28],[14.17,11.24],[14.62,11.54],[14.62,11.63],[14.54,11.71],[14.67,12.18],[14.61,12.18],[14.49,12.34],[14.19,12.37],[14.06,13.08],[14.42,13.08],[14.5,12.97],[14.49,12.87],[14.55,12.77],[14.71,12.72],[14.71,12.65],[14.73,12.68],[14.82,12.64],[14.91,12.33],[14.9,12.15],[15.05,12.08],[15.08,11.97],[15.04,11.88],[15.11,11.78],[15.07,11.66],[15.14,11.53],[15.06,11.42],[15.02,11.18],[15.14,10.52],[15.22,10.49],[15.3,10.31],[15.48,10.13],[15.68,9.99],[15.44,9.93],[15.16,9.99],[14.77,9.92],[14.44,10.0],[14.18,9.98],[13.95,9.65],[14.35,9.17],[14.9,8.77],[14.96,8.68],[15.05,8.64],[15.18,8.48],[15.44,7.84],[15.56,7.79],[15.55,7.63],[15.42,7.44],[15.43,7.39],[15.22,7.25],[15.19,7.09],[15.03,6.78],[14.93,6.71],[14.77,6.32],[14.53,6.19],[14.39,6.04],[14.47,5.92],[14.58,5.92],[14.62,5.86],[14.62,5.5],[14.52,5.29],[14.66,5.16],[14.72,4.62],[14.99,4.41],[15.09,4.12],[15.19,4.06],[15.03,4.03],[15.17,3.76],[15.79,3.11],[15.91,3.1],[15.98,2.98],[16.06,2.94],[16.1,2.84],[16.06,2.71],[16.11,2.7],[16.09,2.51],[16.21,2.22],[16.1,2.19],[16.06,2.0],[15.25,2.0],[15.15,2.04],[15.11,2.0],[14.97,2.03],[14.89,2.01],[14.91,2.06],[14.86,2.12],[14.76,2.07],[14.56,2.21],[14.43,2.13],[14.32,2.17],[13.29,2.16],[13.24,2.27],[12.75,2.24],[12.32,2.31],[12.2,2.28],[11.35,2.3],[11.32,2.17]]]]}},{"type":"Feature","properties":{"t":false},"geometry":{"type":"MultiPolygon","coordinates":[[[[4.06,16.3],[4.18,16.42],[4.18,16.81],[4.24,17.0],[4.23,19.14],[5.79,19.45],[7.48,20.87],[11.97,23.52],[13.48,23.18],[14.22,22.62],[14.98,23.0],[15.17,21.99],[15.18,21.49],[15.3,21.4],[15.61,20.95],[15.54,20.89],[15.57,20.75],[15.97,20.34],[15.74,19.9],[15.47,16.92],[14.37,15.75],[13.83,15.02],[13.76,14.85],[13.76,14.72],[13.64,14.64],[13.66,14.55],[13.45,14.44],[13.61,13.7],[13.33,13.71],[13.23,13.55],[12.84,13.49],[12.87,13.46],[12.81,13.37],[12.56,13.24],[12.47,13.06],[12.06,13.12],[11.85,13.25],[11.44,13.36],[10.67,13.38],[10.12,13.25],[9.93,13.15],[9.59,12.8],[8.94,12.85],[8.68,12.92],[8.53,13.06],[8.41,13.07],[8.11,13.3],[7.82,13.35],[7.39,13.11],[7.2,13.12],[7.07,13.0],[6.94,13.0],[6.37,13.63],[6.23,13.68],[6.14,13.64],[5.52,13.88],[5.37,13.86],[5.23,13.74],[4.93,13.73],[4.86,13.77],[4.51,13.69],[4.25,13.49],[4.13,13.47],[4.09,13.0],[4.0,12.86],[4.0,16.15],[4.06,16.3]]]]}}]};
})();
