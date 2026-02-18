export interface Persona {
  id: string;
  name: string;
  whoTheyAre: string;
  wherePaidFrom: string;
  keyEmotion: string;
  geoFocus: string;
}

export interface ProblemHookVP {
  id: string;
  painPointCategory: string;
  problem: string;
  hook: string;
  valueProp: string;
  bestPersonas: string;
}

export interface TrustSignal {
  id: string;
  category: string;
  trustSignal: string;
  suggestedCopy: string;
  bestUseCase: string;
}

export interface CTA {
  id: string;
  ctaType: string;
  ctaTextEnglish: string;
  ctaTextTurkish: string;
  whenToUse: string;
}

export const personas: Persona[] = [
  { id: 'P1', name: 'Amazon FBA Seller', whoTheyAre: 'Buys products wholesale/private label, sells on Amazon USA/EU. Needs to pay suppliers AND receive Amazon payouts.', wherePaidFrom: 'Amazon Seller Central, Amazon disbursements', keyEmotion: "Frustrated that Payoneer locks their working capital. Can't grow because can't deposit back in.", geoFocus: 'TR / EG / PK' },
  { id: 'P2', name: 'Amazon Dropshipper / Arbitrage', whoTheyAre: 'Finds deals, resells on Amazon without holding inventory. Thin margins — every % in fees destroys profit.', wherePaidFrom: 'Amazon disbursements, direct client payments', keyEmotion: 'Hyper fee-sensitive. Sees every $50 lost to Payoneer as 10 lost sales.', geoFocus: 'TR / EG / PK' },
  { id: 'P3', name: 'Etsy Seller (Physical Products)', whoTheyAre: 'Sells handmade/craft goods globally on Etsy. Often a small business or artisan.', wherePaidFrom: 'Etsy payouts', keyEmotion: 'Proud of their craft, frustrated by financial friction. Wants simplicity.', geoFocus: 'TR / EG' },
  { id: 'P4', name: 'Etsy Seller (Digital Products)', whoTheyAre: 'Sells printables, templates, digital downloads on Etsy. Near-zero marginal cost = very high ROI if fees are low.', wherePaidFrom: 'Etsy payouts', keyEmotion: 'Passive income mindset. Every fee is money they didn\'t work for giving away.', geoFocus: 'TR / EG / PK' },
  { id: 'P5', name: 'Shopify Store Owner', whoTheyAre: 'Runs their own branded store, sells internationally. Needs to receive USD and pay suppliers.', wherePaidFrom: 'Stripe, PayPal, Shopify Payments, direct', keyEmotion: 'Entrepreneurial. Focused on growth. Hates anything that slows them down.', geoFocus: 'TR / EG / PK' },
  { id: 'P6', name: 'eBay Seller', whoTheyAre: 'Sells on eBay — often forced to use Payoneer because eBay Managed Payments requires it.', wherePaidFrom: 'eBay Managed Payments (Payoneer required)', keyEmotion: 'Feels trapped. Would switch immediately if they could.', geoFocus: 'TR / EG' },
  { id: 'P7', name: 'Upwork Freelancer', whoTheyAre: 'Sells skills (dev, design, writing) on Upwork. Earns USD, needs to bring home in local currency.', wherePaidFrom: 'Upwork payouts (Payoneer or ACH)', keyEmotion: 'Skilled professional frustrated by being treated like a criminal. Every withdrawal is stressful.', geoFocus: 'TR / EG / PK' },
  { id: 'P8', name: 'Fiverr Freelancer', whoTheyAre: 'Sells gigs on Fiverr. Often newer/younger freelancer. More price-conscious.', wherePaidFrom: 'Fiverr Revenue Card / Payoneer', keyEmotion: 'Building their career. Counts every dollar. Payoneer fees feel like punishment for success.', geoFocus: 'TR / EG / PK' },
  { id: 'P9', name: 'Direct-to-Client Freelancer', whoTheyAre: 'Senior freelancer who invoices US/EU clients directly. Higher ticket, fewer transactions.', wherePaidFrom: 'Wire transfer, SWIFT, direct bank transfer', keyEmotion: 'Established professional. Values trust, security, and compliance over saving a few bucks.', geoFocus: 'TR / EG' },
  { id: 'P10', name: 'Remote Worker (via Deel / EOR)', whoTheyAre: 'Full-time employee of a foreign company, paid via Deel or similar EOR. Monthly salary in USD.', wherePaidFrom: 'Deel, Remote, Papaya Global, Rippling', keyEmotion: 'Stable income but hates monthly friction. Wants set-and-forget.', geoFocus: 'TR / EG / PK' },
  { id: 'P11', name: 'Freelancer on Appen / iMerit', whoTheyAre: 'Micro-task / AI training data freelancer. Often earns smaller amounts.', wherePaidFrom: 'Appen, iMerit, Scale AI payouts', keyEmotion: 'Motivated by side income. Payoneer minimums ($50) are a real blocker.', geoFocus: 'TR / EG / PK' },
  { id: 'P12', name: 'Solopreneur / Content Creator', whoTheyAre: 'Earns from YouTube AdSense, Substack, Patreon, brand deals, consulting.', wherePaidFrom: 'YouTube, Substack, direct clients, AdSense', keyEmotion: 'Wants financial freedom. Uncomfortable with complexity. Values brand trust.', geoFocus: 'TR / EG' },
];

export const problemHookVPs: ProblemHookVP[] = [
  { id: '1', painPointCategory: 'High Fees', problem: "Payoneer takes 8–10% of every payment. On $50K/yr that's $4,000–5,000 straight into Payoneer's pocket.", hook: 'You earned $50,000 last year. How much of it did Payoneer keep?', valueProp: 'Cenoa charges less than 1%. On the same $50K, you pay ~$500 — saving $3,500+ every year.', bestPersonas: 'P1 P2 P7 P8 P9' },
  { id: '2', painPointCategory: 'High Fees', problem: 'You work hard for every dollar. But between Payoneer fees, bad exchange rates, and bank markups, 8–10% disappears before it even reaches you.', hook: 'Every $1,000 you earn, Payoneer quietly takes $80–100 before you even touch it.', valueProp: 'With Cenoa, that same $1,000 costs you under $10 to receive. Keep 99% of what you earn.', bestPersonas: 'P7 P8 P10 P12' },
  { id: '3', painPointCategory: 'High Fees', problem: "Freelancers on thin margins can't afford 8% fees. For dropshippers and FBA sellers, that's the difference between profit and loss.", hook: "If your margins are 15%, Payoneer's 8% fees just ate half your profit.", valueProp: "Switch to Cenoa's <1% fee. Protect your margins, grow your business.", bestPersonas: 'P2 P3 P4' },
  { id: '4', painPointCategory: 'Slow Transfers', problem: 'Payoneer holds your money for 3–7 business days. You need to pay suppliers NOW, but your own money is locked up in a queue.', hook: 'Why is YOUR money sitting in Payoneer for 5 days?', valueProp: 'Cenoa sends money instantly or same-day. Receive your payouts today, pay your suppliers tomorrow.', bestPersonas: 'P1 P5 P9' },
  { id: '5', painPointCategory: 'Slow Transfers', problem: "When your business depends on cash flow, a 3–5 day hold isn't a minor inconvenience — it's lost deals, missed restocks, and delayed launches.", hook: 'Your Amazon restock just got delayed because Payoneer is holding your own money.', valueProp: 'Cenoa releases funds the same day. Real-time business requires real-time money.', bestPersonas: 'P1 P2 P5' },
  { id: '6', painPointCategory: 'Withdrawal Limits', problem: "Payoneer's $50 minimum withdrawal means small earners get trapped. Their money is stuck until they hit an arbitrary threshold.", hook: "You earned $47 on Appen. Payoneer says: wait.", valueProp: 'Cenoa has no minimum withdrawal. $1 or $10,000 — withdraw whenever you want.', bestPersonas: 'P11 P8 P4' },
  { id: '7', painPointCategory: 'Compliance Friction', problem: "Payoneer randomly freezes accounts and asks for 'enhanced verification' — sometimes days before a major payout.", hook: "Payoneer froze your account the day before your $8,000 payout. Sound familiar?", valueProp: 'Cenoa completes compliance upfront, not mid-payment. Your money moves without surprise holds.', bestPersonas: 'P1 P7 P9' },
  { id: '8', painPointCategory: 'Compliance Friction', problem: "Freelancers and sellers in Turkey, Egypt, Pakistan feel like suspects — constant verification requests, unexplained holds, opaque 'risk reviews'.", hook: "You're not a criminal. Stop being treated like one by your payment processor.", valueProp: "Cenoa is built for your market. Transparent compliance, real human support, no mystery holds.", bestPersonas: 'P7 P8 P1' },
  { id: '9', painPointCategory: 'No USD Account', problem: "Without a US bank account, you can't receive direct ACH, wire, or Stripe payouts. You're forced to use middlemen like Payoneer — and pay their fees.", hook: "Your clients want to pay you via ACH. But you don't have a US bank account.", valueProp: 'Cenoa gives you a real US bank account with routing + account number. Accept ACH, Stripe, direct wire — fee-free.', bestPersonas: 'P9 P7 P5 P12' },
  { id: '10', painPointCategory: 'No USD Account', problem: "Global platforms (Stripe, PayPal, Shopify) require a US bank account to pay out directly. Without one, you lose days and % to conversions.", hook: "Stripe won't pay out to your local bank. Cenoa fixes that.", valueProp: 'Open a free US bank account in 3 minutes. Get your routing and account number. Start receiving from Stripe, Shopify, PayPal today.', bestPersonas: 'P5 P12 P9' },
  { id: '11', painPointCategory: 'Supplier Payments', problem: "Amazon FBA sellers need to pay Chinese/Turkish suppliers, but international wire transfers are expensive, slow, and paperwork-heavy.", hook: "Your next restock is delayed because your wire to the supplier costs $35 and takes 3 days.", valueProp: 'Cenoa lets you pay suppliers globally at near-zero cost, same day. Restock faster, grow faster.', bestPersonas: 'P1 P5' },
  { id: '12', painPointCategory: 'FX / Exchange Rate', problem: "Payoneer's exchange rates are 2–3% above mid-market. On $100K in sales, that's $2,000–3,000 extra in 'invisible' currency loss.", hook: "Payoneer's exchange rate is costing you $2,000+ a year. Did you know?", valueProp: 'Cenoa converts at mid-market rates. No markup. No hidden margin. Just fair currency exchange.', bestPersonas: 'P1 P2 P7 P9' },
  { id: '13', painPointCategory: 'FX / Exchange Rate', problem: "When you convert USD to TRY, EGP, or PKR, every fraction of a percent matters. Payoneer's FX margins pile up into real money.", hook: "Converting $10,000 through Payoneer? You just gave away $200–300 for free.", valueProp: "Cenoa's rates are 80–90% better than Payoneer's. Same dollars, more local currency.", bestPersonas: 'P7 P8 P10 P1' },
  { id: '14', painPointCategory: 'Tax / Compliance for Sellers', problem: "Amazon sellers face complex multi-country tax issues. Their payment processor should make it easier — not add confusion.", hook: "Your payment processor should help your tax compliance, not complicate it.", valueProp: 'Cenoa provides proper documentation, transaction history, and invoice records for clean tax filing.', bestPersonas: 'P1 P5 P9' },
  { id: '15', painPointCategory: 'Platform Lock-In', problem: "eBay forces you to use Payoneer. You have no choice. But that doesn't mean Cenoa can't help with the rest of your financial life.", hook: "eBay locks you into Payoneer. But your savings account doesn't have to be theirs too.", valueProp: 'Use Cenoa for everything else: USD account, supplier payments, savings. Payoneer for eBay. Freedom everywhere else.', bestPersonas: 'P6' },
  { id: '16', painPointCategory: 'Trust / New Platform Fear', problem: "Many freelancers and sellers have been burned before. A new fintech promising low fees sounds like a scam — they've heard it before.", hook: "You've heard 'no fees' before. Usually it means hidden fees somewhere else.", valueProp: "Cenoa is CBB-regulated, trusted by 50,000+ users, and transparent: see our full fee table before you sign up.", bestPersonas: 'P7 P9 P12' },
  { id: '17', painPointCategory: 'Trust / New Platform Fear', problem: "Moving financial accounts is scary. What if there's downtime? What if a payout fails? The risk feels too high.", hook: "Switching payment platforms feels risky. Until you realize the real risk is staying on Payoneer.", valueProp: '99.9% uptime. CBB regulated. 50,000+ active users. Cenoa is the safer choice.', bestPersonas: 'P9 P7 P5' },
  { id: '18', painPointCategory: 'Passive Income / Savings', problem: "Sellers and freelancers work hard to earn money — but their USD just sits in Payoneer earning nothing.", hook: "Your $5,000 USD is sitting in Payoneer. Earning 0%. For months.", valueProp: "Park your USD in Cenoa's savings account. Earn interest. Your money works while you sleep.", bestPersonas: 'P1 P7 P9 P12' },
  { id: '19', painPointCategory: 'Passive Income / Savings', problem: "Freelancers and sellers often hold USD between projects or between payouts. That idle capital could be earning for them.", hook: "Between gigs, your money just sits. It doesn't have to.", valueProp: "Cenoa's USD savings account earns you interest on idle funds. Set it up in 60 seconds.", bestPersonas: 'P7 P8 P12' },
  { id: '20', painPointCategory: 'App / UX Experience', problem: "Payoneer's app is clunky, slow, and built in 2012. Every transaction feels like filing a tax return.", hook: "Why does sending $500 feel like applying for a visa?", valueProp: "Cenoa was built mobile-first, for 2024. Send, receive, convert in 3 taps. That's it.", bestPersonas: 'P8 P4 P11 P12' },
  { id: '21', painPointCategory: 'Customer Support', problem: "Payoneer's support is notoriously bad. Tickets go unanswered. Phone lines route to bots. Your frozen $10,000 waits while you email into the void.", hook: "Payoneer froze $10,000 of your money. Good luck reaching a human.", valueProp: "Cenoa has real human support — live chat, WhatsApp, local phone lines. Your money never waits for a ticket.", bestPersonas: 'P1 P7 P9' },
  { id: '22', painPointCategory: 'Simplicity / Setup', problem: "Opening a bank account as a non-US freelancer used to mean paperwork, delays, apostilles, and rejection.", hook: "Getting a US bank account used to take weeks of paperwork. Now it takes 3 minutes.", valueProp: 'Cenoa account setup: download app → verify ID → get US bank details. No branch visits. No documents.', bestPersonas: 'P7 P8 P10 P11 P12' },
  { id: '23', painPointCategory: 'Simplicity / Setup', problem: "New freelancers don't know how to set up international payments. The learning curve with Payoneer is steep.", hook: "Your first international client wants to pay you. You have no idea how.", valueProp: 'Cenoa gives you a US bank account in 3 minutes. Share your routing number. Get paid like a pro from day 1.', bestPersonas: 'P8 P11 P4 P12' },
  { id: '24', painPointCategory: 'Competitive Positioning', problem: "Wise and Payoneer both exist — but freelancers in TR/EG/PK often feel neither was built with their market in mind.", hook: "Wise is for travelers. Payoneer is for eBay. Cenoa was built for you.", valueProp: "Cenoa is purpose-built for freelancers and e-commerce sellers in emerging markets. Full stop.", bestPersonas: 'P7 P8 P1 P2' },
  { id: '25', painPointCategory: 'Competitive Positioning', problem: "Most payment services are built for US/EU users first. Emerging market users are an afterthought — with worse rates, lower limits, and less support.", hook: "You're not an afterthought. But your payment processor treats you like one.", valueProp: "Cenoa was built for Turkey, Egypt, and Pakistan from day 1. Your market. Your language. Your rates.", bestPersonas: 'P7 P8 P10 P1 P2' },
];

export const trustSignals: TrustSignal[] = [
  { id: 'T1', category: 'Scale & Growth', trustSignal: '50,000+ users onboarded in 1 year', suggestedCopy: '50,000+ freelancers and sellers joined Cenoa in just 12 months.', bestUseCase: 'High-volume awareness ads' },
  { id: 'T2', category: 'Scale & Growth', trustSignal: '30x growth in user count in 1 year', suggestedCopy: 'Cenoa grew 30x in one year. Freelancers vote with their wallets.', bestUseCase: 'Momentum/FOMO ads' },
  { id: 'T3', category: 'Scale & Growth', trustSignal: '30x growth in payment volume in 1 year', suggestedCopy: 'Payment volume grew 30x in 12 months. The world is switching to Cenoa.', bestUseCase: 'Credibility / conversion ads' },
  { id: 'T4', category: 'Scale & Growth', trustSignal: '$100M+ in payment volume processed', suggestedCopy: '$100M+ moved through Cenoa. Trusted at scale.', bestUseCase: 'Enterprise / high-ticket freelancer ads' },
  { id: 'T5', category: 'Regulatory / Trust', trustSignal: 'CBB (Central Bank of Bahrain) licensed', suggestedCopy: 'CBB-licensed. Regulated. Real.', bestUseCase: 'Trust-first campaigns, retargeting' },
  { id: 'T6', category: 'Regulatory / Trust', trustSignal: 'IBAN-enabled accounts for EU payments', suggestedCopy: 'Cenoa gives you a real IBAN. Accept payments from Europe like a local.', bestUseCase: 'EU-client freelancers' },
  { id: 'T7', category: 'Regulatory / Trust', trustSignal: 'Real US bank account (routing + account number)', suggestedCopy: 'Get a real US bank account. Routing number. Account number. Set up in 3 minutes.', bestUseCase: 'Stripe/ACH audience' },
  { id: 'T8', category: 'Regulatory / Trust', trustSignal: 'No surprise holds or account freezes', suggestedCopy: "Your money. Your access. No surprise holds. Ever.", bestUseCase: 'Payoneer frustration retargeting' },
  { id: 'T9', category: 'Fee Proof', trustSignal: 'Less than 1% fee on all incoming payments', suggestedCopy: 'Every payment. Under 1% fee. Guaranteed.', bestUseCase: 'Direct response / fee comparison ads' },
  { id: 'T10', category: 'Fee Proof', trustSignal: '$0 account maintenance fee', suggestedCopy: 'Zero monthly fee. Zero account maintenance fee. Just zero.', bestUseCase: 'Awareness, comparison' },
  { id: 'T11', category: 'Fee Proof', trustSignal: 'Mid-market FX rates (no hidden markup)', suggestedCopy: 'Mid-market FX rates. No markup. No hidden margin.', bestUseCase: 'FX-sensitive personas' },
  { id: 'T12', category: 'Fee Proof', trustSignal: 'No minimum withdrawal limit', suggestedCopy: 'Withdraw $1 or $100,000. No minimums. No waiting.', bestUseCase: 'Appen / small earner segments' },
  { id: 'T13', category: 'User Testimonials (Directional)', trustSignal: '"I saved $3,200 last year by switching from Payoneer" — Amazon FBA seller', suggestedCopy: '"I saved $3,200 last year by switching from Payoneer." — Real Cenoa user, Amazon FBA Seller', bestUseCase: 'Testimonial carousel ads' },
  { id: 'T14', category: 'User Testimonials (Directional)', trustSignal: '"I got my US bank account in under 5 minutes, no BS" — Upwork freelancer', suggestedCopy: '"Got my US bank account in 5 minutes. No paperwork. No wait." — Upwork Freelancer, Turkey', bestUseCase: 'Ease-of-signup campaigns' },
  { id: 'T15', category: 'User Testimonials (Directional)', trustSignal: '"Payoneer held my $8K for 3 weeks. Cenoa transferred it next day" — Seller', suggestedCopy: '"Payoneer held my $8K for 3 weeks. Cenoa transferred it next day." — E-commerce seller', bestUseCase: 'Pain-based retargeting' },
  { id: 'T16', category: 'Speed', trustSignal: 'Same-day or instant transfers available', suggestedCopy: 'Same-day transfers. Your clients pay. You get paid. Today.', bestUseCase: 'Cash flow pain point campaigns' },
  { id: 'T17', category: 'Speed', trustSignal: 'Account setup in under 3 minutes', suggestedCopy: 'Account open. ID verified. Bank details in hand — in under 3 minutes.', bestUseCase: 'Low-friction signup campaigns' },
  { id: 'T18', category: 'Support', trustSignal: 'Human support via WhatsApp + live chat', suggestedCopy: "Real humans. WhatsApp support. Not a ticketing black hole.", bestUseCase: 'Trust-building retargeting' },
  { id: 'T19', category: 'Support', trustSignal: 'Support in Turkish, Arabic, English', suggestedCopy: 'Support in your language. Turkish. Arabic. English. We speak your language.', bestUseCase: 'Local market campaigns' },
  { id: 'T20', category: 'Awards / Recognition', trustSignal: 'Featured in major fintech publications', suggestedCopy: 'As featured in leading fintech media. Cenoa is on the map.', bestUseCase: 'Brand awareness campaigns' },
  { id: 'T21', category: 'Integration / Compatibility', trustSignal: 'Works with Amazon, Etsy, Upwork, Fiverr, Deel, Appen', suggestedCopy: 'Works with every platform you use: Amazon, Etsy, Upwork, Fiverr, Deel, Appen.', bestUseCase: 'Platform-specific campaigns' },
  { id: 'T22', category: 'Integration / Compatibility', trustSignal: 'Direct ACH and SWIFT receiving supported', suggestedCopy: 'ACH. SWIFT. Wire. Cenoa accepts them all. No middleman needed.', bestUseCase: 'Direct client / senior freelancer campaigns' },
  { id: 'T23', category: 'Savings / Returns', trustSignal: 'USD savings account with yield', suggestedCopy: 'Your USD earns interest in Cenoa. Idle money should never really be idle.', bestUseCase: 'Retention / upgrade campaigns' },
  { id: 'T24', category: 'Risk-Free Entry', trustSignal: 'Free to sign up, no commitment, no credit check', suggestedCopy: 'Free to sign up. No commitment. No credit check. What do you have to lose?', bestUseCase: 'Top of funnel / acquisition' },
  { id: 'T25', category: 'Risk-Free Entry', trustSignal: 'No long-term contract or exit fee', suggestedCopy: 'No lock-in. No exit fees. Leave any time. (Spoiler: you won\'t want to.)', bestUseCase: 'Switching hesitation retargeting' },
  { id: 'T26', category: 'Risk-Free Entry', trustSignal: 'Available in 30+ countries', suggestedCopy: 'Available in 30+ countries. If you earn globally, Cenoa has you covered.', bestUseCase: 'Geographic expansion campaigns' },
];

export const ctas: CTA[] = [
  { id: 'C1', ctaType: 'Install / Sign Up', ctaTextEnglish: 'Get Your Free US Bank Account in 3 Minutes →', ctaTextTurkish: '3 Dakikada Ücretsiz ABD Banka Hesabı Aç →', whenToUse: 'Universal — works with any pain point' },
  { id: 'C2', ctaType: 'Install / Sign Up', ctaTextEnglish: "Download Cenoa. Start Saving Today. It's Free.", ctaTextTurkish: "Cenoa'yı İndir. Bugün Tasarruf Etmeye Başla. Ücretsiz.", whenToUse: 'Top of funnel — general awareness' },
  { id: 'C3', ctaType: 'Install / Sign Up', ctaTextEnglish: 'Join 50,000+ Freelancers Who Already Switched', ctaTextTurkish: 'Geçiş Yapan 50.000+ Serbest Çalışana Katıl', whenToUse: 'Social proof driven — FOMO campaigns' },
  { id: 'C4', ctaType: 'Install / Sign Up', ctaTextEnglish: 'Open Your Free Account Now', ctaTextTurkish: 'Ücretsiz Hesabını Hemen Aç', whenToUse: 'Retargeting — warm audience' },
  { id: 'C5', ctaType: 'Install / Sign Up', ctaTextEnglish: 'Start Receiving Global Payments Today', ctaTextTurkish: 'Bugün Global Ödemeleri Almaya Başla', whenToUse: 'New freelancer / first-timer campaigns' },
  { id: 'C6', ctaType: 'Fee Comparison', ctaTextEnglish: 'See How Much You Could Save →', ctaTextTurkish: 'Ne Kadar Tasarruf Edebilirsin? Gör →', whenToUse: 'Fee-sensitive personas (P1 P2 P7 P8)' },
  { id: 'C7', ctaType: 'Fee Comparison', ctaTextEnglish: 'Calculate Your Payoneer Savings →', ctaTextTurkish: 'Payoneer Tasarrufunu Hesapla →', whenToUse: 'High-intent switchers' },
  { id: 'C8', ctaType: 'Fee Comparison', ctaTextEnglish: 'Stop Paying 8%. Pay Less Than 1%', ctaTextTurkish: '%8 Ödemeyi Bırak. %1\'den Az Öde', whenToUse: 'Aggressive comparison campaigns' },
  { id: 'C9', ctaType: 'Trust Building', ctaTextEnglish: 'See Why 50,000+ Chose Cenoa →', ctaTextTurkish: '50.000+ Kişi Neden Cenoa\'yı Seçti? →', whenToUse: 'FOMO + social proof' },
  { id: 'C10', ctaType: 'Trust Building', ctaTextEnglish: 'Try Cenoa Risk-Free. No Credit Card.', ctaTextTurkish: 'Cenoa\'yı Risksiz Dene. Kredi Kartı Gerekmez.', whenToUse: 'Skeptical audience / trust hesitation' },
  { id: 'C11', ctaType: 'Speed / Urgency', ctaTextEnglish: 'Get Paid Faster. Start Today.', ctaTextTurkish: 'Daha Hızlı Öde Al. Bugün Başla.', whenToUse: 'Cash flow pain campaigns' },
  { id: 'C12', ctaType: 'Speed / Urgency', ctaTextEnglish: "Don't Wait Another Week for Your Money →", ctaTextTurkish: 'Paran İçin Bir Hafta Daha Bekleme →', whenToUse: 'Slow payout frustration campaigns' },
  { id: 'C13', ctaType: 'Speed / Urgency', ctaTextEnglish: '3-Minute Setup. Lifetime of Savings.', ctaTextTurkish: '3 Dakika Kurulum. Ömür Boyu Tasarruf.', whenToUse: 'Ease-first positioning' },
  { id: 'C14', ctaType: 'Market-Specific', ctaTextEnglish: 'Built for Turkish Freelancers. Join Free.', ctaTextTurkish: 'Türk Freelancerlar İçin Yapıldı. Ücretsiz Katıl.', whenToUse: 'TR-only campaign' },
  { id: 'C15', ctaType: 'Market-Specific', ctaTextEnglish: 'Your US Bank Account is 3 Minutes Away', ctaTextTurkish: 'ABD Banka Hesabın 3 Dakika Uzakta', whenToUse: 'USD account pain point' },
  { id: 'C16', ctaType: 'Platform-Specific', ctaTextEnglish: 'Amazon Sellers: Stop Losing Profit to Fees →', ctaTextTurkish: 'Amazon Satıcıları: Ücretlere Kâr Kaybetmeyi Bırak →', whenToUse: 'Amazon seller-specific ads' },
  { id: 'C17', ctaType: 'Platform-Specific', ctaTextEnglish: 'Upwork Freelancers: Keep 99% of What You Earn →', ctaTextTurkish: 'Upwork Freelancerlar: Kazandığının %99\'unu Koru →', whenToUse: 'Upwork-specific campaigns' },
  { id: 'C18', ctaType: 'Platform-Specific', ctaTextEnglish: 'Fiverr Sellers: Your Payout Just Got Cheaper →', ctaTextTurkish: 'Fiverr Satıcılar: Ödeme Maliyetin Düştü →', whenToUse: 'Fiverr-specific campaigns' },
];

export const aspectRatios = [
  { id: 'square', label: 'Instagram Square (1:1)', width: 1080, height: 1080 },
  { id: 'story', label: 'Instagram Story (9:16)', width: 1080, height: 1920 },
  { id: 'feed', label: 'Instagram Feed (4:5)', width: 1080, height: 1350 },
  { id: 'facebook', label: 'Facebook Feed (1.91:1)', width: 1200, height: 628 },
  { id: 'linkedin', label: 'LinkedIn (1.91:1)', width: 1200, height: 628 },
];
