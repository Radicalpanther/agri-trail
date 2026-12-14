'use strict';
let params = new URLSearchParams(location.search);
let route = params.get('page') || '/';
params.delete('page');
const readLanguage = () => ['en','hi','mr'].find(l=>l===localStorage.getItem('language')) || 'en';
let language = readLanguage();
document.documentElement.lang = language;

function localUrl(path) {
  const url = new URL(path,'https://local.invalid');
  if (url.pathname !== '/') url.searchParams.set('page',url.pathname);
  return 'index.html'+url.search+url.hash;
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function changeView(update) {
  if (document.startViewTransition && !reducedMotion.matches) {
    document.startViewTransition(update);
  } else {
    update();
  }
}

// Keep the current document, including the scrollable filter bar and loaded images.
history.scrollRestoration = 'manual';
function showLocation(restoreY) {
  const next = new URLSearchParams(location.search);
  const nextRoute = next.get('page') || '/';
  next.delete('page');
  const samePage = nextRoute === route;
  const anchor = document.getElementById(location.hash.slice(1));
  if (samePage && anchor && restoreY == null) {
    anchor.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth'});
    return;
  }
  changeView(() => {
    route = nextRoute;
    params = next;
    render();
    if (restoreY != null) window.scrollTo({top:restoreY,behavior:'instant'});
    else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
    else if (!samePage || route !== '/explore') window.scrollTo({top:0,behavior:'instant'});
  });
}
function navigate(url) {
  if (url.href !== location.href) {
    history.replaceState({y:scrollY},'');
    history.pushState(null,'',url);
  }
  showLocation();
}
window.addEventListener('popstate',event=>showLocation(event.state?.y));
document.addEventListener('click',event=>{
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
  if (!link.getAttribute('href').startsWith('index.html')) return;
  event.preventDefault();
  navigate(new URL(link.href));
});
const router = {
  push(path) { navigate(new URL(localUrl(path),location.href)); },
  refresh() {
    const next = readLanguage();
    if (language !== next) changeView(()=>{
      language = next;
      document.documentElement.lang = language;
      render();
    });
  }
};
modules.set('navigation',{usePathname:()=>route, useSearchParams:()=>params, useRouter:()=>router});
modules.set('link',{default:'a'});
modules.set('leaflet',window.L);

const translators = Object.create(null);
function translate(scope) {
  return translators[scope] ??= (key,values={})=>{
    const path = scope+'.'+key;
    const lookup = dict=>path.split('.').reduce((obj,k)=>obj?.[k],dict);
    const text = lookup(messages[language]) ?? lookup(messages.en) ?? path;
    return text.replace(/\{(\w+), plural, one \{([^{}]*)\} other \{([^{}]*)\}\}/g,
      (_,k,one,many)=>(Number(values[k])===1?one:many).replaceAll('#',values[k]))
      .replace(/\{(\w+)\}/g,(_,k)=>values[k]??'');
  };
}
modules.set('translations',{useTranslations:translate,getTranslations:translate,useLocale:()=>language,getLocale:()=>language});
const icons = {};
for (const [name,vector] of Object.entries(vectors)) {
  icons[name] = ({size=24,color='currentColor',strokeWidth=2,className='',...props})=>
    h('svg',{xmlns:'http://www.w3.org/2000/svg',width:size,height:size,viewBox:'0 0 24 24',
      stroke:color,strokeWidth,fill:'none',strokeLinecap:'round',strokeLinejoin:'round',
      className:'lucide '+vector.className+' '+className,'aria-hidden':true,...props},
      vector.iconNode.map(([tag,attrs])=>h(tag,attrs)));
}
modules.set('icons',icons);

const data = require('lib/mock-data');
const {FARMS:farms, CROPS:crops, PRODUCE_ITEMS:produce, ACTIVITIES:activities} = data;
const farmCropsMap = Object.fromEntries(farms.map(f=>[f.slug,crops.filter(c=>c.linkedFarmSlugs.includes(f.slug)).map(c=>c.id)]));
const productOrigins = [
  [/Saffron|Mongra/,'pampore-saffron-haven'],
  [/Alphonso|jaggery/,'kokan-roots-farmstay'],
  [/Tea|chai/,'brahmaputra-tea-estate'],
  [/Coffee|Arabica/,'coorg-cloud-coffee-estate'],
  [/Apple/,'himachal-apple-highlands']
];
const products = produce.map((p,i)=>{
  const slug = productOrigins.find(([pattern])=>pattern.test(p.name))?.[1];
  const farm = farms.find(f=>f.slug===slug) || farms[i%farms.length];
  return {...p,farm,unit:'1 pack',price_paise:p.pricePaise,stock:30,image_url:p.image};
});
function detail(slug) {
  const farm = farms.find(f=>f.slug===slug);
  const items = portal.overview().products.filter(p=>p.farm_id===farm.id);
  if (!items.length) items.push(...produce.filter((p,i)=>farms[i%farms.length]===farm)
    .map(p=>({...p,unit:'1 pack',price_paise:p.pricePaise,stock:25})));
  if (!items.length) items.push(
    {id:'prod-'+slug+'-1',name:'Organic Farm Harvest Basket',detail:'Seasonal hand-picked farm harvest',unit:'3 kg box',price_paise:35000,stock:20},
    {id:'prod-'+slug+'-2',name:'Raw Floral Blossom Honey',detail:'Cold-extracted unpasteurised apiary honey',unit:'350 g jar',price_paise:42000,stock:15}
  );
  const reviewList = data.getFallbackReviews(slug);
  return {...farm,raw:portal.listings.find(f=>f.id===farm.id),activities:[],products:items.map(p=>({...p,farm_id:farm.id,in_season_months:[]})),
    reviewCount:farm.reviews||reviewList.length,reviewList};
}
modules.set('lib/supabase/queries',{fetchBrowserFarmsWithCrops:async()=>({farms,crops,farmCropsMap,activities})});
modules.set('lib/supabase/queries-server',{
  fetchServerFarms:()=>farms,fetchServerProductsWithFarm:()=>products,fetchServerProduce:()=>produce,
  fetchServerFarmBySlug:detail,fetchNearbyFarmProducts:()=>[]
});

// Frontend demo sessions contain a role only. Credentials are never stored or sent.
function validation(register,t) {
  return {safeParse(input) {
    const error = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)?'validEmail':
      input.password.length<6?'passwordLength':register && input.name.trim().length<2?'nameLength':
      register && input.phone.trim().length<8?'validPhone':null;
    return error ? {success:false,error:{issues:[{message:t('errors.'+error)}]}} : {success:true,data:input};
  }};
}
let role = sessionStorage.getItem('previewRole');
const portal = createPortalDemo(farms,crops,farmCropsMap);
function profile() { return {role,full_name:role==='farmer'?'Rajesh Patil':portal.guest}; }
function account(r) { return r ? {id:'demo',email:r+'@agritrails.dev',user_metadata:{role:r}} : null; }
const auth = {
  async getUser() { return {data:{user:account(role)}}; },
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
  async signOut(){role=null;sessionStorage.removeItem('previewRole');},
  async signInWithPassword({email,password}) {
    const r = email.split('@')[0];
    if (!['tourist','farmer'].includes(r) || email!==r+'@agritrails.dev' || password!=='123456')
      return {error:{message:'Offline preview. Use a demo account below.'}};
    role = r;
    sessionStorage.setItem('previewRole',r);
    return {data:{user:account(r)}};
  },
  async signUp(){return {error:{message:'Registration requires the live service. Please use a demo account.'}};}
};
function createClient(){
  return {auth,from:()=>({
    select(){return this;},eq(){return this;},async in(){return {data:[]};},
    async single(){return {data:role?profile():null};},maybeSingle(){return this.single();},update(){return this;},
    async insert(){throw Error('Reservations require the live service.');}
  })};
}
modules.set('lib/supabase/client',{createClient});
async function previewRequest(url,options={}) {
  const response=(body,status=200)=>Response.json(body,{status});
  if (url==='/api/farmer/overview') return role==='tourist'?response({},403):response(portal.overview());
  if (url==='/api/tourist/bookings') return response({profile:profile(),bookings:portal.stays});
  const edit = url.match(/^\/api\/farmer\/(bookings|reservations|products|farms)\/([^/]+)\/(status|stock|publish)$/);
  if (edit && role!=='tourist' && ['PATCH','POST'].includes(options.method)) {
    const field = edit[3]==='publish'?'published':edit[3];
    const updated = portal.update(edit[1],edit[2],{[field]:JSON.parse(options.body)[field]});
    return response({updated},updated?200:404);
  }
  if (url.startsWith('/api/telegram/status')) return response({connected:false});
  return response({error:'This action requires a live AgriTrails server. No information was sent.'},503);
}
function MapPreview({farm}) {
  return farm?.lat ? h('a',{className:'outline-btn',href:'https://maps.google.com/?q='+farm.lat+','+farm.lng},farm.name) : null;
}
function page() {
  const [,section,slug] = route.split('/');
  const validFarm = ['book','farms'].includes(section) && farms.some(f=>f.slug===slug);
  const view = validFarm ? section+'/[slug]/' : ['explore','login','dashboard'].includes(section)?section+'/':'';
  return [
    h('div',{className:'site-shell'},
      h(require('components/Header').Header,{key:'header-'+role}),
      h(require('app/'+view+'page').default,{key:route,params:{slug}}),
      h(require('components/Footer').Footer)),
    h(require('components/AgriGuide').AgriGuide)
  ];
}
render();
if (location.hash) requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
