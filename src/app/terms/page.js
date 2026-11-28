import { A, INK, MUT, MID, W, PH, Sec, P, UL, Note } from '@/components/legal';

export default function TermsPage(){return(
  <div style={W}>
    <PH tag="Legal" title="Terms & Conditions" date="January 1, 2024" subtitle="Please read these terms carefully. By using The Shelf, you agree to be bound by them."/>
    <Sec title="1. Introduction"><P c="Welcome to The Shelf, a personal book platform operated by [Author Name]. These Terms govern your access to and use of our website, including all purchases, rentals, and interactions on the platform."/><P c="By creating an account or placing an order, you confirm you are at least 18 years of age and agree to these Terms."/><Note c="If you do not agree with any part of these Terms, please do not use The Shelf."/></Sec>
    <Sec title="2. Account registration"><P c="To purchase or rent books, you must create an account. You agree to:"/><UL items={['Provide accurate, current, and complete registration information','Keep your password confidential and not share access','Notify us immediately of any unauthorized use of your account','Accept responsibility for all activity under your account']}/></Sec>
    <Sec title="3. Products and services"><P c="The Shelf offers three book formats: Physical books (printed editions delivered by post), Audiobooks (digital audio files for streaming or download), and Video books (digital video content for streaming). All products are subject to availability."/></Sec>
    <Sec title="4. Pricing and payments"><P c="All prices are in Nigerian Naira (₦). We reserve the right to change prices at any time; changes will not affect already-confirmed orders. Payments are processed via Paystack."/></Sec>
    <Sec title="5. Digital content licence"><P c="When you purchase or rent a digital product, you receive a limited, non-exclusive, non-transferable licence for personal use only."/><UL items={['You must not copy, reproduce, or distribute digital content','You must not circumvent any DRM protection','You must not use content for commercial purposes','You must not transfer or sell your licence']}/></Sec>
    <Sec title="6. User conduct"><UL items={['Do not violate any applicable laws','Do not post harmful or fraudulent content','Do not attempt unauthorized access to the platform','Do not use automated tools to scrape data','Do not impersonate any person or submit false reviews']}/></Sec>
    <Sec title="7. Intellectual property"><P c="All content on The Shelf is the intellectual property of [Author Name] or used with permission. Nothing grants rights beyond what these Terms explicitly state."/></Sec>
    <Sec title="8. Limitation of liability"><P c="The Shelf shall not be liable for any indirect, incidental, or consequential damages. Our total liability shall not exceed the amount you paid for the specific product giving rise to the claim."/></Sec>
    <Sec title="9. Governing law"><P c="These Terms are governed by the laws of the Federal Republic of Nigeria."/></Sec>
    <Sec title="10. Changes to these terms"><P c="We may update these Terms at any time. Continued use after changes constitutes acceptance. Contact us at hello@theshelf.com with any questions."/></Sec>
  </div>
);}

