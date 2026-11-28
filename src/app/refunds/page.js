import { A, INK, MUT, MID, W, PH, Sec, P, UL, Note } from '@/components/legal';

export default function RefundPage(){return(
  <div style={W}>
    <PH tag="Legal" title="Refunds & Returns" date="January 1, 2024" subtitle="We want you to be completely happy. Here's how we make it right."/>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginBottom:'2rem'}}>
      {[['Physical books','14 days','Refund or exchange'],['Audiobooks','48 hours','Faulty files only'],['Video books','48 hours','Faulty files only'],['Rentals','24 hours','Before dispatch only']].map(([label,window,type])=>(
        <div key={label} style={{background:'#fff',border:'0.5px solid rgba(100,80,40,0.15)',borderRadius:10,padding:'12px'}}>
          <p style={{fontWeight:600,fontSize:13,color:INK,marginBottom:3}}>{label}</p>
          <p style={{fontSize:11,color:A,marginBottom:2}}>Window: {window}</p>
          <p style={{fontSize:11,color:MUT}}>{type}</p>
        </div>
      ))}
    </div>
    <Sec title="Physical book returns"><UL items={['Return within 14 days of delivery','Book must be unread, unmarked, and in original packaging','Proof of purchase required','Initiate return through your account or support email']}/><P c="Refunds processed within 5–7 business days. Return shipping is your responsibility unless the item is defective."/><Note c="Books that have been read, damaged, or returned without packaging will not be accepted." type="warn"/></Sec>
    <Sec title="Defective or incorrect items"><P c="Contact support@theshelf.com within 7 days with your order number, description, and photos. We will arrange a free return and replacement or full refund."/></Sec>
    <Sec title="Digital products"><P c="No refunds on digital content once access is granted, except where: the file is technically unplayable and we cannot provide a replacement, or you were incorrectly charged. Contact support within 48 hours."/></Sec>
    <Sec title="Rental refunds"><P c="Physical rentals: full refund if cancelled within 24 hours before dispatch. Security deposits refunded on timely return in good condition. Digital rentals: non-refundable once activated."/></Sec>
    <Sec title="How to request a refund">
      <div style={{background:'#faeeda',borderRadius:10,padding:'14px 16px',border:'0.5px solid rgba(200,136,58,0.2)'}}>
        {[['1','Log in and go to "My Orders"'],['2','Select the order and click "Request Return / Refund"'],['3','Or email support@theshelf.com directly']].map(([n,t])=>(
          <div key={n} style={{display:'flex',gap:10,marginBottom:8,alignItems:'flex-start'}}>
            <div style={{width:20,height:20,borderRadius:'50%',background:A,color:'#fff',fontSize:11,fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>{n}</div>
            <p style={{fontSize:13,color:MID,lineHeight:1.6}}>{t}</p>
          </div>
        ))}
      </div>
    </Sec>
    <Sec title="Refund processing times"><UL items={['Card refunds: 5–10 business days','Bank transfer refunds: 3–5 business days','Store credit: issued within 24 hours']}/></Sec>
  </div>
);}
