import { A, INK, MUT, MID, W, PH, Sec, P, UL, Note } from '@/components/legal';

export default function RentalPolicyPage(){return(
  <div style={W}>
    <PH tag="Legal" title="Rental Policy" date="January 1, 2024" subtitle="Everything you need to know about renting books on The Shelf."/>
    <Note c="Rentals are available for all formats — physical, audiobook, and video book."/>
    <Sec title="Rental durations & pricing">
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:10,marginBottom:14}}>
        {[['7 days','~40% off',false],['14 days','~30% off',true],['30 days','~20% off',false]].map(([p,d,best])=>(
          <div key={p} style={{background:best?'#faeeda':'#f9f5ee',border:`${best?'2':'0.5'}px solid ${best?A:'rgba(100,80,40,0.15)'}`,borderRadius:10,padding:'1rem',textAlign:'center'}}>
            <p style={{fontFamily:'Georgia, serif',fontSize:17,fontWeight:700,color:INK}}>{p}</p>
            <p style={{fontSize:12,color:A,fontWeight:600,marginTop:3}}>{d}</p>
            {best&&<p style={{fontSize:10,color:A,marginTop:3,fontWeight:700,textTransform:'uppercase'}}>Most popular</p>}
          </div>
        ))}
      </div>
    </Sec>
    <Sec title="Physical book rentals"><UL items={['Books are shipped to your address and must be returned by the due date','A refundable security deposit may be required for 30-day rentals','Books must be returned in the same condition as received','You are responsible for return shipping costs','Late fees apply after the due date','Rental begins from the date of dispatch, not receipt']}/></Sec>
    <Sec title="Digital rentals (audiobooks & video books)"><UL items={['Access begins immediately upon payment','Content is available in your dashboard for the rental duration','Downloading or screen-recording is strictly prohibited','Access is automatically revoked at the end of the period','No physical return required']}/></Sec>
    <Sec title="Extensions"><P c="You may extend a rental up to 24 hours before the due date from your dashboard. Extensions are pro-rated. Each rental may be extended up to two times."/></Sec>
    <Sec title="Late returns"><Note c="We recommend setting a calendar reminder before your rental due date to avoid late fees." type="warn"/><P c="Physical books returned late incur a daily fee of [X]% of the purchase price, up to the full price. Digital rentals: access is auto-removed — no late fees apply."/></Sec>
    <Sec title="Cancellations"><P c="Physical rentals may be cancelled within 24 hours if not yet dispatched. Digital rentals cannot be cancelled once access is granted."/></Sec>
  </div>
);}

