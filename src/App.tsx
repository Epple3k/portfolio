import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type CSSProperties } from 'react';
import { responsivePanel, casePanelOffset } from './snap';
import { allProjects, experiments, projects, type Project } from './projects';

const navLinks = [{label:'products',href:'/#products'},{label:'documentation',href:'/documentation/'},{label:'lab',href:'/lab/'},{label:'info',href:'/info/'}];
const resume = '/Emit_Rice_Resume.pdf';
const contactLinks = [
  { label:'email', href:'mailto:rice.emit3k@gmail.com' },
  { label:'linkedin', href:'https://www.linkedin.com/in/emit-rice/' },
  { label:'github', href:'https://github.com/Epple3k' },
  { label:'resume', href:resume },
];
type ContactKind = typeof contactLinks[number]['label'];
const contactNames: Record<string,string> = {email:'Email',linkedin:'LinkedIn',github:'GitHub',resume:'Résumé'};
function ContactIcon({kind}:{kind:ContactKind}) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="contact-icon" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    {kind==='email'?<><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.8 6.6 8.2 6.3 8.2-6.3"/></>:kind==='linkedin'?<g fill="currentColor" stroke="none"><circle cx="5.7" cy="5.6" r="2"/><path d="M4 9h3.4v11H4zM10 9h3.3v1.5c.7-1.1 1.8-1.8 3.4-1.8 3 0 4.3 1.8 4.3 5v6.3h-3.5v-6c0-1.6-.5-2.4-1.8-2.4-1.5 0-2.3 1-2.3 2.5V20H10z"/></g>:kind==='github'?<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.58 9.58 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>:<><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 15.5h6M9 18h4"/></>}
  </svg>;
}
function ContactLink({item}:{item:typeof contactLinks[number]}) {
  return <a href={item.href} aria-label={contactNames[item.label]} title={contactNames[item.label]} className={`contact-link${item.label==='resume'?' contact-resume':''}`} target={item.href.startsWith('mailto:')?undefined:'_blank'} rel={item.href.startsWith('mailto:')?undefined:'noreferrer'}><ContactIcon kind={item.label}/></a>;
}
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const plainClick = (e: MouseEvent<HTMLAnchorElement>) => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const projectHref = (p: Project) => `/projects/${p.slug}/`;

function goToFrame(id: string, moveFocus = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const url = new URL(window.location.href);
  url.hash = id === 'opening' ? '' : id;
  history.replaceState(history.state, '', url);
  if(moveFocus) el.focus({preventScroll:true});
  el.scrollIntoView({block:'start',behavior:reducedMotion()?'auto':'smooth'});
}

function Navigation({visible=true, home=false, opening=false, artwork=false}: {visible?:boolean;home?:boolean;opening?:boolean;artwork?:boolean}) {
  const [menu,setMenu] = useState(false);
  const [contacts,setContacts] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const contactToggle = useRef<HTMLButtonElement>(null);
  const resumeRef = useRef<HTMLAnchorElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const suppressContactFocus = useRef(false);
  useLayoutEffect(()=>{
    const nav=navRef.current;
    if(!nav)return;
    const update=()=>document.documentElement.style.setProperty('--actual-ribbon-height',`${Math.ceil(nav.getBoundingClientRect().height)}px`);
    update();const observer=new ResizeObserver(update);observer.observe(nav);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!menu&&!contacts) return;
    const escape = (e:KeyboardEvent)=>{
      if(e.key!=='Escape')return;
      if(contacts){
        suppressContactFocus.current=true;
        if(contactRef.current?.contains(document.activeElement)){
          if(window.matchMedia('(hover: none), (max-width: 950px)').matches)contactToggle.current?.focus();
          else resumeRef.current?.focus();
        }
        setContacts(false);suppressContactFocus.current=false;
      }else if(menu){setMenu(false);toggleRef.current?.focus();}
    };
    const outside = (e:PointerEvent)=>{
      if(!navRef.current?.contains(e.target as Node))setMenu(false);
      if(!contactRef.current?.contains(e.target as Node))setContacts(false);
    };
    window.addEventListener('keydown',escape); document.addEventListener('pointerdown',outside);
    return ()=>{window.removeEventListener('keydown',escape);document.removeEventListener('pointerdown',outside);};
  },[menu,contacts]);
  useEffect(()=>{if(!visible||opening){setContacts(false);setMenu(false);}},[visible,opening]);
  const navigate = (e:MouseEvent<HTMLAnchorElement>, href:string) => {
    setMenu(false);setContacts(false);
    if(home && plainClick(e) && (href==='/' || href==='/#products')) { e.preventDefault(); if(e.detail!==0&&document.activeElement instanceof HTMLElement)document.activeElement.blur(); goToFrame(href==='/'?'opening':'products',e.detail===0); }
  };
  return <nav ref={navRef} className={`navigation ${visible?'navigation--visible':''}${opening?' navigation--opening':''}${artwork?' navigation--artwork':''}${menu||contacts?' navigation--menu-open':''}`} aria-label="Primary navigation">
    <a className="navigation__name" href="/" onClick={e=>navigate(e,'/')}>emit rice</a>
    <div className="navigation__links">{navLinks.map(item=><a href={item.href} key={item.label} onClick={e=>navigate(e,item.href)}>{item.label}</a>)}</div>
    <div ref={contactRef} className="navigation__contact"
      onPointerEnter={e=>{if(e.pointerType==='mouse'){setMenu(false);setContacts(true);}}}
      onPointerLeave={e=>{if(e.pointerType==='mouse'&&!contactRef.current?.contains(document.activeElement?.matches(':focus-visible')?document.activeElement:null))setContacts(false);}}
      onFocusCapture={()=>{if(!suppressContactFocus.current&&document.activeElement===resumeRef.current&&resumeRef.current?.matches(':focus-visible')){setMenu(false);setContacts(true);}}}
      onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setContacts(false);}}>
      <a ref={resumeRef} className="navigation__resume" href={resume} target="_blank" rel="noreferrer" aria-label="Résumé" title="Résumé"><ContactIcon kind="resume"/></a>
      <button ref={contactToggle} className="navigation__contact-toggle" type="button" aria-label="Show contact links" aria-expanded={contacts} aria-controls="contact-menu" onClick={()=>{setMenu(false);setContacts(v=>!v);}}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg></button>
      <div id="contact-menu" className={`navigation__contact-panel ${contacts?'navigation__contact-panel--open':''}`} inert={!contacts}>
        <div className="navigation__contact-list">{contactLinks.filter(item=>item.label!=='resume').map(item=><ContactLink key={item.label} item={item}/>)}</div>
      </div>
    </div>
    <button ref={toggleRef} className="navigation__toggle" type="button" aria-expanded={menu} aria-controls={menu?"mobile-menu":undefined} onClick={()=>{setContacts(false);setMenu(v=>!v);}}>{menu?'close':'menu'}</button>
    {menu&&<div id="mobile-menu" className="navigation__mobile">{navLinks.map(item=><a key={item.label} href={item.href} onClick={e=>navigate(e,item.href)}>{item.label}<span aria-hidden="true">↗</span></a>)}</div>}
  </nav>;
}

// Reuse the same navigation at the opening and over the project collection.
// Directory links stay in place; the transparent navigation adapts over artwork.
function useRibbon(home:boolean) {
  const [opening,setOpening] = useState(()=>home&&window.scrollY<=48);
  const [artwork,setArtwork] = useState(!home);
  useLayoutEffect(()=>{
    let frame=0;
    const update=()=>{frame=0;setOpening(home&&window.scrollY<=48);
      const navMid=(document.querySelector('.navigation')?.getBoundingClientRect().height??64)/2;
      setArtwork(Array.from(document.querySelectorAll('.project-cover')).some(el=>{const rect=el.getBoundingClientRect();return rect.top<=navMid&&rect.bottom>navMid;}));
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    update();const observer=new ResizeObserver(schedule);document.querySelectorAll('.project-cover').forEach(el=>observer.observe(el));window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('pageshow',schedule);
    return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('pageshow',schedule);};
  },[home]);
  return {visible:true,opening:home&&opening,artwork};
}

function IntroCopy({footer=false}:{footer?:boolean}) {
  return <div className={`introduction__copy${footer?' introduction__copy--footer':''}`}>
    {footer?<p className="intro-name">emit rice</p>:<h1 id="intro-title">emit rice</h1>}
    <p>selected work in product systems, enterprise software, and research</p>
    <p>2026<br/>Florida / USA<br/>available summer 2027</p>
  </div>;
}
function Arrow({direction='diagonal'}:{direction?:'diagonal'|'down'}) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
    {direction==='diagonal'?<path d="M6 26 26 6M10 6H26V22"/>:<path d="M16 4V27M6 17 16 27 26 17"/>}
  </svg>;
}
const openingLogos = [
  {file:'fsu-business.webp', name:'Florida State University, Herbert Wertheim College of Business', detail:'Academic affiliation', href:'https://wertheim.fsu.edu/'},
  {file:'fsu-honors.webp', name:'FSU Honors in the Major', detail:'Planned application; program information', href:'https://honors.fsu.edu/honors-major'},
  {file:'santa-fe-honors.webp', name:'Santa Fe College Honors', detail:'Honors program information', href:'https://www.sfcollege.edu/honors/'},
  {file:'uc-davis.webp', name:'UC Davis / Coursera', detail:'SQL for Data Science — course completion', href:'/credentials/sql-for-data-science.pdf'},
  {file:'mckinsey.webp', name:'McKinsey.org', detail:'Forward — completed December 2026', href:'/credentials/mckinsey-forward.pdf'},
  {file:'ideo.webp', name:'IDEO U', detail:'Human-Centered Systems Thinking — upcoming course', href:'https://www.ideou.com/products/human-centered-systems-thinking'},
  {file:'figma.webp', name:'Figma', detail:'Figma Essential Training — LinkedIn Learning course completion', href:'/credentials/figma-essential-training.pdf'},
  {file:null, name:'DataCamp', detail:'Introduction to Git — course completion', href:'/credentials/introduction-to-git.pdf'},
  {file:'scouts.webp', name:'Scouting America', detail:'Eagle Scout — issued June 2024', href:'/credentials/eagle-scout.pdf'},
];
function LogoRibbon(){
  const [paused,setPaused]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [keyboard,setKeyboard]=useState(false);
  const releaseTemporaryPause=()=>{setHovered(false);setKeyboard(false);};
  useEffect(()=>{
    // Opening an external tab can leave :hover and :focus-within latched.
    // Clear only temporary pauses; preserve the user's explicit pause choice.
    const release=()=>{setHovered(false);setKeyboard(false);};
    window.addEventListener('blur',release);window.addEventListener('focus',release);
    window.addEventListener('pageshow',release);document.addEventListener('visibilitychange',release);
    return()=>{window.removeEventListener('blur',release);window.removeEventListener('focus',release);window.removeEventListener('pageshow',release);document.removeEventListener('visibilitychange',release);};
  },[]);
  return <div className={`logo-ribbon${keyboard?' logo-ribbon--keyboard':''}`} role="group" aria-label="Education, professional development and distinctions"
    onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true);}}
    onPointerLeave={()=>setHovered(false)}
    onFocusCapture={e=>{if(e.target instanceof HTMLElement && e.target.matches('a:focus-visible'))setKeyboard(true);}}
    onKeyDown={e=>{if(e.key==='Tab')setKeyboard(true);}}
    onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setKeyboard(false);}}>
    <div className="logo-ribbon__viewport">
      <div className={`logo-ribbon__track${paused||hovered?' logo-ribbon__track--paused':''}`}>
        {[0,1].map(copy=><div className="logo-ribbon__group" key={copy} data-copy={copy}>
          {openingLogos.map(logo=><a key={logo.name} href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={`${logo.name}: ${logo.detail} (opens in a new tab)`} title={`${logo.name} · ${logo.detail}`} tabIndex={copy===1?-1:0} onClick={e=>{releaseTemporaryPause();if(e.detail>0)e.currentTarget.blur();}}>{logo.file?<img src={`/assets/global/logos/${logo.file}`} alt="" draggable={false}/>:<span className="logo-ribbon__wordmark">DataCamp</span>}</a>)}
        </div>)}
      </div>
    </div>
    <button className="logo-ribbon__pause" type="button" aria-label={paused?'Play logo ribbon':'Pause logo ribbon'} onClick={()=>{releaseTemporaryPause();setPaused(v=>!v);}}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{paused?<path d="M5 3 12 8 5 13Z"/>:<path d="M5 3v10M11 3v10"/>}</svg>
    </button>
  </div>;
}
function Introduction(){
  const [hint,setHint]=useState(false);
  useEffect(()=>{
    let timer=0;
    const clear=()=>{window.clearTimeout(timer);timer=0;};
    const update=()=>{
      clear();setHint(false);
      if(window.scrollY<8&&!document.hidden&&!reducedMotion())timer=window.setTimeout(()=>setHint(true),3200);
    };
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    update();window.addEventListener('scroll',update,{passive:true});document.addEventListener('visibilitychange',update);media.addEventListener('change',update);
    return()=>{clear();window.removeEventListener('scroll',update);document.removeEventListener('visibilitychange',update);media.removeEventListener('change',update);};
  },[]);
  return <section id="opening" tabIndex={-1} className="introduction snap-section" aria-labelledby="intro-title" data-ribbon-theme="light">
    <LogoRibbon/>
    <IntroCopy/>
    <nav className="intro-contacts" aria-label="Contact and résumé">{contactLinks.map(item=><ContactLink key={item.label} item={item}/>)}</nav>
    <a href="#products" className="scroll-indicator" aria-label="Scroll to selected projects" onClick={e=>{if(plainClick(e)){e.preventDefault();goToFrame('products',e.detail===0);}}}><span className={hint?'scroll-indicator__motion scroll-indicator__motion--idle':'scroll-indicator__motion'}><Arrow direction="down"/></span></a>
  </section>;
}

function SiteFooter(){return <footer className="site-footer" data-ribbon-theme="light" aria-label="Site information and directory">
  <IntroCopy footer/>
  <nav className="footer-directory" aria-label="Footer directory">
    <div className="footer-directory__group"><p>directory</p><a href="/">index</a>{navLinks.map(link=><a key={link.label} href={link.href}>{link.label}</a>)}</div>
    <div className="footer-directory__group"><p>elsewhere</p>{contactLinks.map(item=><ContactLink key={item.label} item={item}/>)}</div>
  </nav>
</footer>;}

// Native scrolling remains in control. Once motion settles, align the panel
// in the direction of travel after a short reveal. The footer is the final
// full-height snap destination on the homepage.
function usePanelSnap(mode:'home'|'case'='home'){
  useEffect(()=>{
    let timer=0, animation=0, pointerHeld=false, lastY=window.scrollY, direction=0, pending=false;
    let settling=false, userIntent=mode==='home';
    const selector=mode==='home'?'.home .snap-section, .site-footer':'.case-study .snap-section, .site-footer';
    const clear=()=>{window.clearTimeout(timer);timer=0;};
    const stop=()=>{if(animation)cancelAnimationFrame(animation);animation=0;settling=false;};
    const settle=()=>{
      timer=0;
      if(pointerHeld||!pending||settling)return;
      pending=false;
      if(reducedMotion()||window.innerHeight<481||(mode==='case'&&document.querySelector('.case-hero--expanded')))return;
      const height=document.documentElement.clientHeight;
      const panels=Array.from(document.querySelectorAll<HTMLElement>(selector)).map(el=>({el,top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom}));
      const panel=responsivePanel(panels,height,direction);
      if(!panel)return;
      const offset=mode==='case'?casePanelOffset(panel,height):panel.bottom-panel.top>height+4?0:panel.top;
      if(Math.abs(offset)<2)return;
      const active=document.activeElement;
      if(active instanceof HTMLElement&&active.matches(':focus-visible')&&active.closest(selector)&&!panel.el.contains(active))return;
      // A short settling motion, never an additional forced scroll gesture.
      const from=window.scrollY,to=Math.max(0,Math.min(document.documentElement.scrollHeight-height,from+offset));
      const duration=Math.min(430,Math.max(180,180+Math.abs(to-from)*.28));
      const begin=performance.now();settling=true;
      const step=(now:number)=>{
        if(reducedMotion()){stop();return;}
        const t=Math.min(1,(now-begin)/duration);
        const ease=t*t*(3-2*t);
        window.scrollTo({top:from+(to-from)*ease,behavior:'instant'});
        if(t<1)animation=requestAnimationFrame(step);
        else{animation=0;settling=false;lastY=window.scrollY;}
      };
      animation=requestAnimationFrame(step);
    };
    const schedule=()=>{clear();if(!pointerHeld&&!settling)timer=window.setTimeout(settle,155);};
    const onScroll=()=>{const y=window.scrollY;if(settling){lastY=y;return;}if(Math.abs(y-lastY)<=.1)return;direction=Math.sign(y-lastY);lastY=y;if(!userIntent)return;pending=true;schedule();};
    const interrupt=()=>{clear();stop();pending=false;lastY=window.scrollY;};
    const onDown=(e:PointerEvent)=>{pointerHeld=true;interrupt();if(mode==='case')userIntent=e.pointerType==='touch'||e.clientX>=document.documentElement.clientWidth;};
    const onUp=()=>{pointerHeld=false;if(pending)schedule();};
    const onWheel=()=>{
      // Some composited wheel events arrive after the native scroll movement.
      const moved=window.scrollY-lastY, hadPending=pending, wasSettling=settling;
      interrupt();userIntent=true;
      if(!wasSettling&&(hadPending||Math.abs(moved)>.1)){
        if(Math.abs(moved)>.1)direction=Math.sign(moved);
        pending=true;schedule();
      }
    };
    const onTouch=()=>{interrupt();userIntent=true;};
    const onHash=()=>{if(mode==='case'){interrupt();userIntent=false;}};
    const onKey=(e:KeyboardEvent)=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)){interrupt();userIntent=true;}else if(mode==='case'){interrupt();userIntent=false;}};
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('wheel',onWheel,{passive:true});
    window.addEventListener('touchstart',onTouch,{passive:true});
    window.addEventListener('hashchange',onHash);
    window.addEventListener('pointerdown',onDown,{passive:true});
    window.addEventListener('pointerup',onUp,{passive:true});
    window.addEventListener('pointercancel',onUp,{passive:true});
    window.addEventListener('keydown',onKey);
    window.addEventListener('blur',onUp);
    return()=>{clear();stop();window.removeEventListener('scroll',onScroll);window.removeEventListener('wheel',onWheel);window.removeEventListener('touchstart',onTouch);window.removeEventListener('hashchange',onHash);window.removeEventListener('pointerdown',onDown);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);window.removeEventListener('keydown',onKey);window.removeEventListener('blur',onUp);};
  },[mode]);
}

function CoverImage({project,priority=false}:{project:Project;priority?:boolean}){
  if(!project.coverImage) return null;
  return <picture className="project-cover__image">{project.mobileCoverImage&&<source media="(max-width: 600px)" srcSet={project.mobileCoverImage}/>}<img src={project.coverImage} alt={project.coverAlt||`${project.name} product interface`} style={{objectPosition:project.focalPoint||'center'}} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} decoding="async"/></picture>;
}
function ProjectCover({project,index}:{project:Project;index:number}){
  return <a id={index===0?'products':`cover-${project.slug}`} className={`project-cover snap-section project-cover--${project.theme}`} style={{backgroundColor:project.background}} data-ribbon-theme={project.theme} href={projectHref(project)} aria-label={`View ${project.name} case study`} onClick={e=>{if(plainClick(e)){e.preventDefault();history.replaceState({...history.state,portfolioScroll:window.scrollY},'');history.pushState({portfolioProduct:true},'',projectHref(project));window.dispatchEvent(new Event('portfolio:open'));}}}>
    <div className="cover-stage"><CoverImage project={project} priority={index===0}/></div><span className="project-cover__arrow" aria-hidden="true"><Arrow/></span>
  </a>;
}
function Home(){
  const ribbon=useRibbon(true);
  usePanelSnap();
  useLayoutEffect(()=>{
    document.documentElement.classList.add('home-scroll');
    return()=>{document.documentElement.classList.remove('home-scroll');};
  },[]);
  return <><Navigation {...ribbon} home/><main className="home"><Introduction/>{projects.map((p,i)=><ProjectCover project={p} index={i} key={p.slug}/>)}</main></>;
}

function Interior({title,subtitle,children}:{title:string;subtitle?:string;children:ReactNode}){
  return <><Navigation/><main className="interior"><header className="page-heading"><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</header>{children}</main></>;
}
// A cover starts at its original viewport height. Only after the actual image
// has had a chance to decode do we reveal the heading by reducing the height.
// Anchored documentation visits and restored history entries bypass the entrance.
function useCaseEntrance(animate:boolean) {
  const hero = useRef<HTMLElement>(null);
  const titleBand = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(() => animate && !location.hash && !reducedMotion());
  // Fit the entire heading band beneath the image, even if a title wraps or
  // a short/mobile viewport cannot accommodate a literal quarter-height band.
  useLayoutEffect(()=>{
    const band=titleBand.current, cover=hero.current;
    if(!band||!cover)return;
    const update=()=>cover.style.setProperty('--case-title-height',`${Math.ceil(band.getBoundingClientRect().height)}px`);
    update();const observer=new ResizeObserver(update);observer.observe(band);
    return()=>observer.disconnect();
  },[]);
  useEffect(() => {
    if (!expanded) return;
    let cancelled = false;
    let hold = 0;
    const finish = () => { if (!cancelled) setExpanded(false); };
    const fallback = window.setTimeout(finish, 1000);
    const image = hero.current?.querySelector('img');
    const ready = image ? image.decode().catch(() => undefined) : Promise.resolve();
    void ready.then(() => { if (!cancelled) hold = window.setTimeout(finish, 110); });
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (media.matches) finish(); };
    media.addEventListener('change', onMotion);
    window.addEventListener('wheel', finish, {passive:true, once:true});
    window.addEventListener('touchmove', finish, {passive:true, once:true});
    return () => { cancelled=true; clearTimeout(hold); clearTimeout(fallback); media.removeEventListener('change', onMotion); window.removeEventListener('wheel', finish); window.removeEventListener('touchmove', finish); };
  }, [expanded]);
  return {hero, titleBand, expanded, finish: () => setExpanded(false)};
}
function LivePreview({project}:{project:Project}){
  const [active,setActive]=useState(false);
  if(!project.previewUrl)return null;
  return <figure className="live-preview"><div className="live-preview__bar"><span>live project window</span><a href={project.live} target="_blank" rel="noreferrer">open separately ↗</a></div>{active?<iframe src={project.previewUrl} title={`${project.name} live project preview`} loading="lazy" sandbox="allow-scripts allow-same-origin" referrerPolicy="strict-origin-when-cross-origin"/>:<button type="button" className="live-preview__start" onClick={()=>setActive(true)}>load live preview ↗</button>}<figcaption>Actual project, loaded only on request. External embedding may be restricted.</figcaption></figure>;
}
function CaseContents({project,mobile=false}:{project:Project;mobile?:boolean}){
  return <nav className={`case-index${mobile?' case-index--mobile':' case-index--desktop'}`} aria-label="Case study contents"><p className="eyebrow">contents</p><a href="#overview">00 / overview</a>{project.sections.map((s,i)=><a key={s.id} href={`#${s.id}`}>{String(i+1).padStart(2,'0')} / {s.title.toLowerCase()}</a>)}<a href="#limitations">limitations</a><a href="#artifacts">supporting material</a></nav>;
}
function CaseStudy({project,animate}:{project:Project;animate:boolean}){
  const ribbon=useRibbon(false);
  const entrance=useCaseEntrance(animate && !!project.coverImage);
  usePanelSnap('case');
  const next=allProjects[(allProjects.findIndex(p=>p.slug===project.slug)+1)%allProjects.length];
  const title=<header ref={entrance.titleBand} className="case-title-band"><h1>{project.name}</h1><p className="eyebrow">{project.category}</p></header>;
  const advance=(e:MouseEvent<HTMLAnchorElement>)=>{if(!plainClick(e))return;e.preventDefault();entrance.finish();goToFrame('overview',e.detail===0);};
  return <><Navigation {...ribbon}/><main className="case-study">
    {project.coverImage&&<div className="case-cover-panel snap-section" id="case-cover">
      <header ref={entrance.hero} className={`project-cover case-hero ${entrance.expanded?'case-hero--expanded':''} project-cover--${project.theme}`} style={{backgroundColor:project.background,'--case-tint':project.tint||project.background,'--case-tint-opacity':project.tintOpacity??.24} as CSSProperties} data-ribbon-theme={project.theme}>
        <div className="cover-stage"><CoverImage project={project} priority/></div><span className="case-hero__tint" aria-hidden="true"/><a className="project-cover__arrow" href="#overview" aria-label="Read case study" onClick={e=>{if(entrance.expanded&&plainClick(e)){e.preventDefault();entrance.finish();return;}advance(e);}}><Arrow direction="down"/></a>
      </header>{title}
    </div>}
    <div className={`case-content${project.coverImage?'':' case-content--text-only'}`} data-ribbon-theme="light">
      <section id="overview" tabIndex={-1} className="case-overview snap-section">
        {!project.coverImage&&title}
        <div className="case-overview__main"><p className="eyebrow">00 / overview</p><p className="case-lead">{project.description}</p><div className="inline-links"><a href={project.live} target="_blank" rel="noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 5h6v6M19 5l-9 9"/><path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>open project</a><a href={project.source} target="_blank" rel="noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></svg>source</a></div></div>
        <dl className="metadata"><dt>role</dt><dd>{project.role}</dd><dt>status</dt><dd>{project.status}</dd>{project.disciplines&&<><dt>disciplines</dt><dd>{project.disciplines}</dd></>}</dl>
        <CaseContents project={project} mobile/>
      </section>
      <div className="case-layout"><CaseContents project={project}/>
        <article className="case-article">{project.sections.map((s,i)=><section id={s.id} className="case-section snap-section" key={s.id} aria-labelledby={`${s.id}-title`}><div className="case-section__heading"><p className="eyebrow">{String(i+1).padStart(2,'0')} / {project.name}</p><h2 id={`${s.id}-title`}>{s.title}</h2>{s.lead&&<p className="case-section__lead">{s.lead}</p>}</div><div className="case-section__entries">{s.entries.map(e=><div className="entry" key={e.title}><h3>{e.title}</h3><p>{e.text}</p></div>)}</div></section>)}
        <section id="limitations" className="case-section snap-section" aria-labelledby="limitations-title"><div className="case-section__heading"><p className="eyebrow">{String(project.sections.length+1).padStart(2,'0')} / {project.name}</p><h2 id="limitations-title">Limitations</h2></div><div className="case-section__entries"><p>{project.limitation}</p></div></section>
        <section id="artifacts" className="case-section snap-section" aria-labelledby="artifacts-title"><div className="case-section__heading"><p className="eyebrow">{String(project.sections.length+2).padStart(2,'0')} / {project.name}</p><h2 id="artifacts-title">Supporting material</h2></div><div className="case-section__entries"><a className="text-link" href={project.source} target="_blank" rel="noreferrer">Source & existing documentation ↗</a><LivePreview project={project}/></div><footer className="case-footer"><a href="/#products">← all products</a><a href={projectHref(next)}>next / {next.name} ↗</a></footer></section>
        </article>
      </div>
    </div></main></>;
}
function Documentation(){return <Interior title="documentation" subtitle="Technical reference and supporting work."><div className="directory">{allProjects.map(p=><section key={p.slug} className="directory-group"><h2>{p.name}</h2>{p.sections.map(s=><a className="directory-row" key={s.id} href={`${projectHref(p)}#${s.id}`}><span>{s.title}</span><span>case study section</span><span aria-hidden="true">↗</span></a>)}<a className="directory-row" href={p.source} target="_blank" rel="noreferrer"><span>Source & existing documentation</span><span>repository</span><span>↗</span></a></section>)}</div></Interior>;}
function Lab(){return <Interior title="lab" subtitle="Experiments in interaction, data and sound."><div className="lab-grid">{experiments.map(p=><a key={p.slug} href={projectHref(p)} className="lab-entry"><div className="lab-label"><h2>{p.name}</h2><span>↗</span></div><p>{p.description}</p></a>)}</div></Interior>;}
function Info(){return <Interior title="info" subtitle="Product systems, enterprise software, and research."><div className="info-grid"><section><h2>profile</h2><p>Information Systems and Finance student at Florida State University, working across financial operations, applied AI research and technical product development.</p><p>Florida / USA<br/>available summer 2027</p></section><section><h2>experience</h2><h3>Florida State University</h3><p>Qualitative Data Analyst (Research Assistant), School of Information. September 2026 – present. Human-centered AI, requirements gathering and civic participation.</p><h3>First Winter Park</h3><p>Financial Operations Specialist. October 2026 – present.</p><p>Promoted from Accounting &amp; Finance Intern (August 2025 – October 2026). Financial operations, cross-platform expense reconciliation, automated reporting dashboards and budget workflows across Shelby Next, FNBO and ChurchTeams.</p><h3>Santa Fe College Collegiate DECA</h3><p>Vice President of Finance and Operations. September 2024 – September 2025.</p><h3>Technology Student Association</h3><p>Chapter President (2023–2024); Chapter Secretary (2022–2023).</p></section><section><h2>education</h2><h3>Florida State University</h3><p>Management Information Systems & Finance. Expected graduation: 2028.</p><h3>Santa Fe College</h3><p>Associate in Arts, Business Administration, 2026. Honors coursework; Spring 2026 Dean’s List.</p></section><section><h2>credentials</h2><div className="credential-directory">{openingLogos.map(logo=><a key={logo.name} href={logo.href} target="_blank" rel="noopener noreferrer"><strong>{logo.name}</strong><span>{logo.detail} ↗</span></a>)}</div></section><section><h2>contact</h2><div className="info-links" aria-label="Contact and résumé">{contactLinks.map(item=><ContactLink key={item.label} item={item}/>)}</div></section><section><h2>colophon</h2><p>React, TypeScript and CSS. A full-viewport catalog with an editorial technical reference.</p></section></div></Interior>;}
function Notes(){return <Interior title="notes" subtitle="Writing, research updates and observations."><p className="quiet-note">The existing notes archive is not included in this export. Content migration is pending.</p></Interior>;}
function resolveRoute(){const path=location.pathname.replace(/\/+$/,'')||'/';const legacy=new URLSearchParams(location.search);const slug=path.startsWith('/projects/')?path.slice('/projects/'.length):path==='/'?legacy.get('project'):null;const project=allProjects.find(p=>p.slug===(slug==='2030-canvas'?'2030canvas':slug));return {path,project,notes:path==='/notes'||(path==='/'&&legacy.get('blog')==='1')};}
export default function App(){
  const [navigation,setNavigation]=useState(()=>({route:resolveRoute(),kind:'initial' as 'initial'|'open'|'pop',url:location.pathname+location.search}));
  const {path,project,notes}=navigation.route;
  useLayoutEffect(()=>{
    const open=()=>setNavigation({route:resolveRoute(),kind:'open',url:location.pathname+location.search});
    const pop=()=>setNavigation(previous=>previous.url===location.pathname+location.search?previous:{route:resolveRoute(),kind:'pop',url:location.pathname+location.search});
    window.addEventListener('portfolio:open',open);window.addEventListener('popstate',pop);
    return()=>{window.removeEventListener('portfolio:open',open);window.removeEventListener('popstate',pop);};
  },[]);
  useLayoutEffect(()=>{
    document.title=project?`${project.name} / emit rice`:path==='/'&&!notes?'emit rice / selected work':`${notes?'notes':path.slice(1)} / emit rice`;
    const timing=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
    const isHome=path==='/'&&!project&&!notes;
    const restore=navigation.kind==='pop'||(navigation.kind==='initial'&&timing?.type==='back_forward');
    if(restore&&isHome&&Number.isFinite(history.state?.portfolioScroll)){
      window.scrollTo({top:history.state.portfolioScroll,behavior:'instant'});
    }else if(location.hash){
      let id=location.hash.slice(1);try{id=decodeURIComponent(id);}catch{/* malformed hash */}
      document.getElementById(id)?.scrollIntoView({behavior:'instant'});
    }else if(navigation.kind!=='initial'||!restore){window.scrollTo({top:0,behavior:'instant'});}
  },[navigation,path,project,notes]);
  const timing=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  const animate=navigation.kind==='open'||(navigation.kind==='initial'&&timing?.type!=='back_forward');
  const page=project?<CaseStudy key={project.slug} project={project} animate={animate}/>:notes?<Notes/>:path==='/'?<Home/>:path==='/documentation'?<Documentation/>:path==='/lab'?<Lab/>:path==='/info'||path==='/information'?<Info/>:<Interior title="page not found"><a className="text-link" href="/">return to index ↗</a></Interior>;
  return <>{page}<SiteFooter/></>;
}
