const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const outputPath = path.join(__dirname, '..', 'Growthwapi_Launch_Plan_And_Offers.pdf');
const doc = new PDFDocument({ margin: 40, size: 'A4' });
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// Palette
const navy = '#1E3A8A';
const slate = '#0F172A';
const textDark = '#334155';
const muted = '#64748B';
const orange = '#EA580C';
const green = '#16A34A';
const purple = '#7C3AED';
const border = '#CBD5E1';
const lightBg = '#F8FAFC';

function drawHeader() {
  doc.rect(0, 0, 595.28, 86).fill(navy);
  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('GROWTHWAPI — LAUNCH PLAN & OFFERS', 40, 22);
  doc.fontSize(10.5).font('Helvetica').fillColor('#BFDBFE')
    .text('Complete Pricing, Offers List & 1 December 2026 Launch Checklist (Updated: 26 Nov 2026)', 40, 52);
  doc.y = 104;
}

function sectionTitle(title) {
  if (doc.y > 720) doc.addPage();
  doc.fillColor(slate).fontSize(13).font('Helvetica-Bold').text(title, 40, doc.y);
  doc.rect(40, doc.y + 3, 515, 1.2).fill(border);
  doc.moveDown(0.7);
}

function drawBox(y, height, fill, stroke) {
  doc.rect(40, y, 515, height).fillAndStroke(fill, stroke);
}

drawHeader();

// SECTION 1: PLANS & PRICING
sectionTitle('1. Growthwapi Plans & Pricing (Live in Production)');

const plans = [
  {
    name: 'Free Trial (7 Days)',
    price: 'Rs. 0',
    quotas: '50 Utility  |  30 Marketing',
    details: 'Full dashboard testing with phone/email anti-abuse protection.'
  },
  {
    name: 'Starter Plan',
    price: 'Rs. 999 / mo',
    quotas: '1,000 Utility  |  500 Marketing',
    details: 'Official Meta WhatsApp API, Basic Shared Inbox, 1 Team Seat, Templates, Unlimited Contacts CRM.'
  },
  {
    name: 'Growth Plan (Most Popular)',
    price: 'Rs. 2,999 / mo',
    quotas: '5,000 Utility  |  2,000 Marketing',
    details: 'Multi-Agent Team Inbox, 5 Team Seats, AI Smart Bot (500 replies/mo), Bulk Broadcasts, Analytics.'
  },
  {
    name: 'Pro Plan',
    price: 'Rs. 7,999 / mo',
    quotas: '20,000 Utility  |  10,000 Marketing',
    details: 'Unlimited Team Seats, AI Smart Bot (2,000 replies/mo), REST API & Webhooks, Priority 1-on-1 Support.'
  }
];

plans.forEach((p, idx) => {
  const y = doc.y;
  const h = 44;
  drawBox(y, h, idx === 2 ? '#FFF7ED' : lightBg, idx === 2 ? '#FDBA74' : border);
  doc.fillColor(idx === 2 ? orange : navy).fontSize(10.5).font('Helvetica-Bold').text(p.name, 50, y + 7);
  doc.fillColor(slate).fontSize(10.5).font('Helvetica-Bold').text(p.price, 430, y + 7, { width: 115, align: 'right' });
  doc.fillColor(green).fontSize(8.5).font('Helvetica-Bold').text(`Quotas: ${p.quotas}`, 50, y + 21);
  doc.fillColor(textDark).fontSize(8.5).font('Helvetica').text(p.details, 50, y + 32, { width: 495 });
  doc.y = y + h + 6;
});

doc.fontSize(9).font('Helvetica-Bold').fillColor(slate)
  .text('Wallet Overage Rates: ', 40, doc.y + 2, { continued: true })
  .font('Helvetica').fillColor(textDark)
  .text('Utility: Rs. 0.25/msg   |   Marketing: Rs. 0.95/msg');
doc.fontSize(9).font('Helvetica-Bold').fillColor(slate)
  .text('Super Admin (growthwapi@gmail.com): ', 40, doc.y + 3, { continued: true })
  .font('Helvetica').fillColor(textDark)
  .text('Permanent Lifetime PRO, Rs. 0 billing, unlimited team seats, wallet recharge/plan cards hidden.');
doc.moveDown(1.2);

// SECTION 2: COMPLETE OFFERS LIST
sectionTitle('2. Complete Offers List (For Users)');

// Offer 1
let y1 = doc.y;
drawBox(y1, 74, '#EFF6FF', '#93C5FD');
doc.fillColor(navy).fontSize(10.5).font('Helvetica-Bold')
  .text('Offer 1: Grand Launch Offer — Coupon Code: LAUNCH50 (Flat 50% OFF)', 50, y1 + 8);
doc.fillColor(textDark).fontSize(8.8).font('Helvetica')
  .text('• Validity: 1 Dec 2026 to 25 Dec 2026 (First subscription discount: Starter Rs. 499 | Growth Rs. 1,499 | Pro Rs. 3,999)', 50, y1 + 24)
  .text('• Smart Urgency Timer (1-15 Dec Signups): Trial khatam hone ke baad 3-day personal urgency timer chalega.', 50, y1 + 37)
  .text('• Fixed Deadline (16-25 Dec Signups): Offer automatically expires on 25 Dec 2026, 11:59 PM IST.', 50, y1 + 50);
doc.y = y1 + 82;

// Offer 2
let y2 = doc.y;
drawBox(y2, 86, '#F0FDF4', '#86EFAC');
doc.fillColor(green).fontSize(10.5).font('Helvetica-Bold')
  .text('Offer 2: 3+3 Loyalty Reward — Auto 50% OFF on 3-Month Pack (No Coupon Needed)', 50, y2 + 8);
doc.fillColor(textDark).fontSize(8.8).font('Helvetica')
  .text('• Rule: User must complete 3 strictly consecutive paid months (Starter/Growth/Pro) with max 5-day grace period.', 50, y2 + 24)
  .text('• Strict Reset: Even 1 month gap resets streak to 0. LOYALTY50 public coupon is completely removed.', 50, y2 + 37)
  .text('• Server-Side Auto Discount: Only applies when buying 3-Month Pack together (1-month renewal = normal price).', 50, y2 + 50)
  .text('• 3-Month Pack Discounted Prices: Starter Rs. 1,499 (Save Rs. 1,498) | Growth Rs. 4,499 | Pro Rs. 11,999.', 50, y2 + 63);
doc.y = y2 + 94;

// Offer 3 & 4
let y3 = doc.y;
drawBox(y3, 46, '#FEFCE8', '#FDE047');
doc.fillColor('#A16207').fontSize(10.5).font('Helvetica-Bold')
  .text('Offer 3: Founder Member Badge (First 10 Paid Subscribers)', 50, y3 + 8);
doc.fillColor(textDark).fontSize(8.8).font('Helvetica')
  .text('Platform ke pehle 10 paid users ko dashboard pe special Founder Member badge + rank (#1 to #10) milega (Admin excluded).', 50, y3 + 24, { width: 495 });
doc.y = y3 + 54;

let y4 = doc.y;
drawBox(y4, 52, '#F5F3FF', '#C4B5FD');
doc.fillColor(purple).fontSize(10.5).font('Helvetica-Bold')
  .text('Offer 4: 10 December Mystery Gift & Affiliate Program (26 Dec Unlock)', 50, y4 + 8);
doc.fillColor(textDark).fontSize(8.8).font('Helvetica')
  .text('• 10 Dec Mystery Gift: Dashboard banner live hai — 10 Dec ko special surprise gift reveal hoga.', 50, y4 + 24)
  .text('• Affiliate / Referral Program: 26 Dec 2026 se unlock hoga (tab tak signup page pe referral code box hidden hai).', 50, y4 + 37);
doc.y = y4 + 62;

// SECTION 3: 1 DEC CHECKLIST
if (doc.y > 560) doc.addPage();
sectionTitle('3. 1 December 2026 Launch Readiness Checklist');

const checklist = [
  { status: 'DONE', color: green, title: 'Render Backend & Vercel Frontend Deploy (Commit 3ad2933)', desc: 'Latest 3+3 Loyalty Rewards, Admin UI hiding, and Launch Offers live on production.' },
  { status: 'DONE', color: green, title: 'Supabase Subscriptions Table Columns', desc: 'duration_months (integer) and loyalty_discount_applied (boolean) added.' },
  { status: 'TODO', color: orange, title: 'Razorpay Live Mode & Test Transaction (27-28 Nov)', desc: 'Verify rzp_live_ keys in Render env. Run 1 real Rs. 100 test payment on a non-admin account.' },
  { status: 'TODO', color: orange, title: 'Meta Business Manager & Embedded Signup Test (28-29 Nov)', desc: 'Ensure Meta card is active for welcome messages. Test full signup -> 7-day trial -> WhatsApp connect flow.' },
  { status: 'TODO', color: orange, title: '1 Dec Launch Creatives & Marketing (29-30 Nov)', desc: 'Prepare Instagram/WhatsApp status posts: LAUNCH50 (50% OFF), 7-Day Free Trial & Founder Badge (#1-#10).' },
  { status: 'TODO', color: orange, title: 'Finalize 10 Dec Mystery Gift & Support Readiness (30 Nov)', desc: 'Decide exact 10 Dec reward (e.g. bonus credits/templates) and verify Setup Guide + WhatsApp support number.' }
];

checklist.forEach((item) => {
  const y = doc.y;
  const h = 42;
  drawBox(y, h, lightBg, border);
  doc.rect(50, y + 9, 44, 16).fill(item.color);
  doc.fillColor('#FFFFFF').fontSize(8).font('Helvetica-Bold').text(item.status, 50, y + 13, { width: 44, align: 'center' });
  doc.fillColor(slate).fontSize(9.8).font('Helvetica-Bold').text(item.title, 104, y + 8);
  doc.fillColor(textDark).fontSize(8.5).font('Helvetica').text(item.desc, 104, y + 22, { width: 440 });
  doc.y = y + h + 6;
});

doc.moveDown(0.5);
doc.fillColor(muted).fontSize(8).font('Helvetica')
  .text('Generated for Growthwapi (growthwapi.in) — Ready for Grand Launch on 1 December 2026.', 40, doc.y, { align: 'center', width: 515 });

doc.end();

stream.on('finish', () => {
  console.log('PDF successfully generated at:', outputPath);
});
