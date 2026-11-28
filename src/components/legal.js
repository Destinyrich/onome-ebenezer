import Link from 'next/link';

export const A='#c8883a',INK='#1a1208',MUT='#7a6a50',MID='#4a3c28';
export const W={maxWidth:820,margin:'0 auto',padding:'clamp(2rem,4vw,3rem) 1.5rem 4rem'};
export const PH=({tag,title,subtitle,date})=>(
  <div style={{marginBottom:'1.75rem',paddingBottom:'1.25rem',borderBottom:`1px solid rgba(100,80,40,0.12)`}}>
    <p style={{fontSize:11,color:A,letterSpacing:'1.5px',textTransform:'uppercase',marginBottom:5}}>{tag}</p>
    <h1 style={{fontFamily:'Georgia, serif',fontSize:'clamp(22px,4vw,38px)',fontWeight:700,color:INK,marginBottom:subtitle?8:0}}>{title}</h1>
    {subtitle&&<p style={{fontSize:15,color:MUT,lineHeight:1.7,maxWidth:560}}>{subtitle}</p>}
    {date&&<p style={{fontSize:12,color:MUT,marginTop:8,fontStyle:'italic'}}>Last updated: {date}</p>}
  </div>
);
export const Sec=({title,children})=>(
  <div style={{marginBottom:'1.75rem'}}>
    <h2 style={{fontFamily:'Georgia, serif',fontSize:'clamp(16px,2.5vw,20px)',fontWeight:600,color:INK,marginBottom:10,paddingBottom:7,borderBottom:`1px solid rgba(100,80,40,0.1)`}}>{title}</h2>
    <div style={{fontSize:15,lineHeight:1.85,color:MID}}>{children}</div>
  </div>
);
export const P=({c})=><p style={{marginBottom:10}}>{c}</p>;
export const UL=({items})=><ul style={{paddingLeft:18,marginBottom:10}}>{items.map((i,n)=><li key={n} style={{marginBottom:5}}>{i}</li>)}</ul>;
export const Note=({c,type})=><div style={{background:type==='warn'?'#fff8ec':'#faeeda',borderLeft:`3px solid ${type==='warn'?'#f0b429':A}`,padding:'10px 14px',borderRadius:'0 7px 7px 0',fontSize:14,color:MUT,marginBottom:12}}>{c}</div>;

