import { A, INK, MUT, MID, W, PH, Sec, P, UL, Note } from '@/components/legal';

export default function PrivacyPage(){return(
  <div style={W}>
    <PH tag="Legal" title="Privacy Policy" date="January 1, 2024" subtitle="Your privacy matters. This policy explains what data we collect, how we use it, and your rights."/>
    <Sec title="1. Who we are"><P c="The Shelf is operated by [Author Name]. We are the data controller responsible for personal data collected through our platform. Contact us at hello@theshelf.com."/></Sec>
    <Sec title="2. What data we collect">
      <p style={{fontWeight:600,color:INK,marginBottom:4,marginTop:8}}>Account & identity</p><UL items={['Full name, email address, password (encrypted)','Profile picture (optional)']}/>
      <p style={{fontWeight:600,color:INK,marginBottom:4,marginTop:8}}>Orders & transactions</p><UL items={['Purchase and rental history','Billing and shipping address','Payment details (processed by Paystack — we never store card numbers)','Invoice records']}/>
      <p style={{fontWeight:600,color:INK,marginBottom:4,marginTop:8}}>Usage data</p><UL items={['IP address and device info','Browser type and pages visited']}/>
    </Sec>
    <Sec title="3. How we use your data"><UL items={['Process and fulfil orders and rentals','Manage your account','Send order confirmations and rental reminders','Respond to enquiries','Improve our platform','Send marketing emails (opt-in only)','Comply with legal obligations','Detect and prevent fraud']}/><Note c="We never sell your personal data to third parties."/></Sec>
    <Sec title="4. Legal basis"><UL items={['Contract performance — to fulfil orders','Legitimate interests — to improve services','Legal obligation — tax and regulatory compliance','Consent — for marketing (withdrawable anytime)']}/></Sec>
    <Sec title="5. Cookies"><P c="We use cookies to keep you logged in, remember preferences, and analyse traffic. You can control cookies through your browser settings."/></Sec>
    <Sec title="6. Data sharing"><P c="We share data only with trusted service providers: Paystack (payments), shipping partners, email providers, analytics tools, and cloud hosting. All are contractually bound to protect your data."/></Sec>
    <Sec title="7. Data retention"><UL items={['Account data: while account is active','Transaction records: 7 years','Marketing data: until you unsubscribe','Support correspondence: 2 years']}/></Sec>
    <Sec title="8. Your rights"><UL items={['Access — request a copy of your data','Rectification — correct inaccurate data','Erasure — request deletion','Restrict processing','Data portability','Object to processing','Withdraw consent']}/><P c="Email hello@theshelf.com to exercise these rights. We respond within 30 days."/></Sec>
    <Sec title="9. Security"><P c="We implement SSL/TLS encryption, secure password hashing, and access controls. No internet transmission is 100% secure."/></Sec>
    <Sec title="10. Children's privacy"><P c="The Shelf is not directed at children under 13. Contact us immediately if you believe we have collected data about a child."/></Sec>
    <Sec title="11. Changes"><P c="We may update this policy and will notify you of material changes. Continued use constitutes acceptance."/></Sec>
  </div>
);}

