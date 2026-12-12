'use client';
import {useEffect,useMemo,useState} from 'react';
import {Search,Play,Plus,Check,Menu,UserCircle,Film,Clock,ShieldCheck,LogIn,LogOut} from 'lucide-react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4031/api/v1';
type Item={id:string;title:string;description:string;category:string;genre:string;duration_seconds:number;thumbnail_url:string;required_plan:string};
export default function Home(){
 const [items,setItems]=useState<Item[]>([]),[query,setQuery]=useState(''),[category,setCategory]=useState('All'),[selected,setSelected]=useState<Item|null>(null),[token,setToken]=useState(''),[user,setUser]=useState<any>(null),[email,setEmail]=useState('viewer@streamsphere.test'),[password,setPassword]=useState('StreamSphere123!'),[message,setMessage]=useState(''),[subscription,setSubscription]=useState<any>(null),[progress,setProgress]=useState<any[]>([]),[videoError,setVideoError]=useState(false);
 async function load(){try{const r=await fetch(`${API}/catalog`);const d=await r.json();setItems(d.items||[])}catch{setMessage('API is unavailable. Start Docker Compose and refresh.')}}
 useEffect(()=>{load()},[]);
 async function login(e:any){e.preventDefault();try{const r=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw Error(d.error?.message||'Sign in failed');setToken(d.token);setUser(d.user);setMessage(`Welcome back, ${d.user.name}`);const h={Authorization:`Bearer ${d.token}`};const [s,p]=await Promise.all([fetch(`${API}/subscriptions/me`,{headers:h}),fetch(`${API}/watch-progress`,{headers:h})]);setSubscription((await s.json()).subscription);setProgress((await p.json()).items||[])}catch(e:any){setMessage(e.message)}}
 async function play(item:Item){if(!token){setMessage('Sign in to authorize playback.');setSelected(item);return}try{const r=await fetch(`${API}/playback/${item.id}/authorize`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({device_id:'web-browser'})});const d=await r.json();if(!r.ok)throw Error(d.error?.message||'Playback authorization failed');setVideoError(false);if(!d.playback_url)throw Error('Playback was authorized, but this title has no video file URL configured.');setSelected({...item,playback_url:d.playback_url} as any);setMessage('Playback authorized. Press Play in the video controls if it does not start automatically.')}catch(e:any){setMessage(e.message)}}
 const categories=['All',...Array.from(new Set(items.map(i=>i.category)))];
 const filtered=useMemo(()=>items.filter(i=>(category==='All'||i.category===category)&&(`${i.title} ${i.genre}`.toLowerCase().includes(query.toLowerCase()))),[items,category,query]);
 return <main className="min-h-screen">
  <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090d18]/90 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"><div className="flex items-center gap-3"><div className="rounded-xl bg-violet-600 p-2"><Film/></div><span className="text-xl font-black tracking-tight">Stream<span className="text-violet-400">Sphere</span></span></div><nav className="hidden gap-7 text-sm text-slate-300 md:flex"><a href="#browse">Browse</a><a href="#continue">Continue Watching</a><a href="#plans">Plans</a></nav><div className="flex items-center gap-3">{user?<><span className="hidden text-sm text-slate-300 sm:block">{user.name} · {user.role}</span><button onClick={()=>{setToken('');setUser(null);setSubscription(null);setProgress([]);setSelected(null);setMessage('Signed out')}} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm"><LogOut size={16}/>Sign out</button></>:<button onClick={()=>document.getElementById('signin')?.scrollIntoView({behavior:'smooth'})} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold">Sign in</button>}</div></div></header>
  <section className="relative isolate overflow-hidden"><div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#090d18_8%,rgba(9,13,24,.85)_45%,rgba(9,13,24,.1)),url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1800')] bg-cover bg-center opacity-80"/><div className="mx-auto max-w-7xl px-5 py-24 md:py-32"><p className="mb-4 text-xs font-bold uppercase tracking-[.3em] text-violet-300">Your entertainment universe</p><h1 className="max-w-2xl text-5xl font-black leading-tight md:text-7xl">Stories worth <span className="text-violet-400">staying</span> for.</h1><p className="mt-5 max-w-xl text-lg text-slate-300">Discover unforgettable films, originals and documentaries. One destination for everything you love to watch.</p><a href="#browse" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold"><Play size={18} fill="currentColor"/>Explore titles</a></div></section>
  {message&&<div className="mx-auto mt-5 max-w-7xl px-5"><div className="rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 text-sm text-violet-100">{message}<button className="float-right" onClick={()=>setMessage('')}>×</button></div></div>}
  <section id="browse" className="mx-auto max-w-7xl px-5 py-12"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-violet-300">HANDPICKED FOR YOU</p><h2 className="mt-1 text-3xl font-bold">Explore the collection</h2></div><div className="flex items-center gap-2 rounded-xl border border-white/10 bg-panel px-3 py-2"><Search size={18} className="text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles or genres" className="w-48 bg-transparent text-sm outline-none"/></div></div><div className="mb-6 flex flex-wrap gap-2">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-4 py-2 text-sm ${category===c?'bg-violet-600':'bg-panel text-slate-300'}`}>{c}</button>)}</div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{filtered.map(item=><article key={item.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-panel"><div className="relative aspect-[4/3] overflow-hidden"><img src={item.thumbnail_url||'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800'} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><button onClick={()=>play(item)} className="absolute bottom-3 right-3 rounded-full bg-violet-600 p-3 shadow-xl"><Play size={18} fill="white"/></button><span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs">{item.required_plan}</span></div><div className="p-4"><p className="text-xs text-violet-300">{item.category} · {item.genre}</p><h3 className="mt-1 text-lg font-bold">{item.title}</h3><p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.description}</p><button onClick={()=>setSelected(item)} className="mt-4 text-sm font-semibold text-violet-300">View details →</button></div></article>)}</div>{filtered.length===0&&<p className="py-16 text-center text-slate-400">No titles match your search.</p>}</section>
  <section id="continue" className="mx-auto max-w-7xl px-5 pb-12"><div className="mb-4 flex items-center gap-2"><Clock className="text-violet-300"/><h2 className="text-2xl font-bold">Continue watching</h2></div>{user&&progress.length?<div className="grid gap-3 md:grid-cols-3">{progress.map(p=><div key={p.content_id} className="rounded-xl bg-panel p-4"><b>{p.title}</b><p className="mt-1 text-sm text-slate-400">{Math.floor(p.position_seconds/60)} minutes watched</p></div>)}</div>:<p className="text-sm text-slate-400">Sign in to see your watch history and progress.</p>}</section>
  <section id="plans" className="mx-auto max-w-7xl px-5 pb-16"><div className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-950/70 to-panel p-8 md:p-12"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-center"><div><p className="text-sm font-bold uppercase tracking-widest text-violet-300">Membership</p><h2 className="mt-2 text-3xl font-black">Your plan, your entertainment.</h2><p className="mt-2 text-slate-300">{subscription?`Current plan: ${subscription.plan} · ${subscription.status}`:'Sign in to check your subscription entitlement.'}</p></div><div className="flex items-center gap-3 text-sm text-slate-200"><ShieldCheck className="text-violet-300"/> Secure playback authorization</div></div></div></section>
  {!user && (
   <section id="signin" className="mx-auto max-w-xl px-5 pb-20">
    <div className="rounded-2xl border border-white/10 bg-panel p-7">
     <h2 className="text-2xl font-bold">Welcome to StreamSphere</h2>
     <p className="mt-1 text-sm text-slate-400">Use the demo viewer or admin account.</p>
     <form onSubmit={login} className="mt-5 space-y-3">
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
       className="w-full rounded-lg border border-white/10 bg-[#090d18] p-3"
       placeholder="Email" required />
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)}
       className="w-full rounded-lg border border-white/10 bg-[#090d18] p-3"
       placeholder="Password" required />
      <button type="submit"
       className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 p-3 font-bold hover:bg-violet-500">
       <LogIn size={18}/>Sign in
      </button>
     </form>
     <p className="mt-3 text-xs text-slate-500">
      Demo: viewer@streamsphere.test or admin@streamsphere.test · StreamSphere123!
     </p>
    </div>
   </section>
  )}
  {selected&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"><div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-panel"><div className="flex justify-end p-3"><button onClick={()=>setSelected(null)} className="text-2xl">×</button></div>{(selected as any).playback_url ? (
     <div className="relative bg-black">
      <video
       key={(selected as any).playback_url}
       controls
       autoPlay
       playsInline
       preload="auto"
       className="max-h-[65vh] min-h-56 w-full bg-black"
       src={(selected as any).playback_url}
       onError={() => {
        setVideoError(true);
        setMessage('The video file could not be loaded. The sample media URL may be unavailable or blocked by your network. Check the video request in DevTools → Network.');
       }}
       onCanPlay={() => {
        setVideoError(false);
        setMessage('Video loaded. You can now watch this title.');
       }}
      />
      {videoError && (
       <div className="p-4 text-center text-sm text-amber-200">
        Video could not be loaded. Check your internet connection and the media URL configured for this title.
       </div>
      )}
     </div>
    ) : (
     <img src={selected.thumbnail_url} alt="" className="max-h-64 w-full object-cover"/>
    )}<div className="p-6"><p className="text-sm text-violet-300">{selected.category} · {selected.genre}</p><h2 className="mt-1 text-2xl font-bold">{selected.title}</h2><p className="mt-3 text-slate-300">{selected.description}</p><button onClick={()=>play(selected)} className="mt-5 flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-bold"><Play size={17}/>Play title</button></div></div></div>}
  <footer className="border-t border-white/10 py-7 text-center text-sm text-slate-500">© 2026 StreamSphere · Built for the Orion LMS learning assessment</footer>
 </main>
}

