// Demo data shared by the dashboard screens. "Today" in the demo is Wednesday, 16 December.

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

// Shop ids are short codes (eg. 'FH'). New shops get one when they are added.
export type ShopId = string
export type Shop = { name: string; owner?: string; mobile?: string; district?: string; isNew?: boolean; place: string; via: string; last: string; since: string; limit: number; pays: string; usual: string; idle?: number; due?: { amt: number; text: string; tone: 'r' | 'a' | 'n'; used: string } }
export const SHOPS: Record<ShopId, Shop> = {
  RG: { name: 'Royal Gents', place: 'Mukkam', via: 'Bus parcel', last: '15 Dec', since: '2023', limit: 50000, pays: 'UPI', usual: 'formal shirts', due: { amt: 27300, text: '4 days overdue', tone: 'r', used: '₹27.3k of ₹50k' } },
  FH: { name: 'Fashion Hub', place: 'Kozhikode', via: 'Courier', last: '15 Dec', since: '2024', limit: 40000, pays: 'UPI', usual: 'polo tees', due: { amt: 18400, text: 'due today', tone: 'a', used: '₹18.4k of ₹40k' } },
  TM: { name: 'Trend Mens', place: 'Vadakara', via: 'Lorry', last: 'today', since: '2024', limit: 40000, pays: 'UPI', usual: 'kasavu tees' },
  SP: { name: 'Style Point', place: 'Feroke', via: 'Courier', last: '15 Dec', since: '2025', limit: 30000, pays: 'UPI', usual: 'printed tees', due: { amt: 18400, text: 'due Fri, 18 Dec', tone: 'n', used: '₹18.4k of ₹30k' } },
  GP: { name: 'Gents Point', place: 'Koyilandy', via: 'Bus parcel', last: '8 Nov', since: '2024', limit: 30000, pays: 'Bank', usual: 'polo tees', idle: 38 },
  FC: { name: 'Fit Club', place: 'Ramanattukara', via: 'Courier', last: '1 Nov', since: '2025', limit: 30000, pays: 'UPI', usual: 'crew tees', idle: 45 },
  SZ: { name: 'Style Zone', place: 'Balussery', via: 'Bus parcel', last: '25 Oct', since: '2024', limit: 30000, pays: 'UPI', usual: 'formal shirts', idle: 52 },
}
// December sales per shop (1–16 Dec). Adds up to the ₹2,86,000 on Home and My sales.
export const MONTH_SALES: Partial<Record<ShopId, number>> = { TM: 149200, SP: 64800, FH: 38400, RG: 16800 }
export const SHOP_IDS: ShopId[] = Object.keys(SHOPS)

export type DesignId = string
export const DESIGNS: Record<DesignId, { name: string; img: string; price: number; sizes: string[]; stock: string; low?: boolean }> = {
  navy: { name: 'Navy polo', img: 'navy', price: 320, sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 'Stock ok · XL 24 left', low: true },
  kasavu: { name: 'Kasavu border tee', img: 'white', price: 260, sizes: ['S', 'M', 'L', 'XL'], stock: 'Stock ok' },
  olive: { name: 'Olive crew tee', img: 'olive', price: 240, sizes: ['S', 'M', 'L', 'XL'], stock: 'Stock ok · L 18 left', low: true },
  printed: { name: 'Printed tee', img: 'printed', price: 230, sizes: ['S', 'M', 'L', 'XL'], stock: 'Stock ok' },
  formal: { name: 'Formal shirt · Sky', img: 'formal', price: 280, sizes: ['M', 'L', 'XL'], stock: 'Stock ok' },
  denim: { name: 'Denim shirt', img: 'denim', price: 480, sizes: ['M', 'L', 'XL', 'XXL'], stock: 'Made to order · 5 days', low: true },
}
export const DESIGN_IDS: DesignId[] = Object.keys(DESIGNS)
// Photo path for a design: a saved file name, or an uploaded photo (blob/data URL).
export const pic = (img: string, size: 'cat' | 'dash' = 'dash') => (/^(blob:|data:|https?:)/.test(img) ? img : `/${size}/${img}.webp`)
export const sizeRange = (d: DesignId) => { const s = DESIGNS[d].sizes; return `${s[0]}–${s[s.length - 1]}` }

// Production stages: 0 received, 1 cutting, 2 stitching, 3 packing, 4 sent, 5 delivered.
export const STAGES = ['Order received', 'Cutting', 'Stitching', 'Packing', 'Sent', 'Delivered']
export type Order = {
  id: string; shop: ShopId; design: DesignId; item: string; pcs: number; amt: number; via: string
  placed: string; stage: number; times: string[]; next: string[]; prog: string
  pay: string; payTone?: 'r' | 'g'; due?: number; fromLink?: boolean
}
export const statusOf = (s: number) => (s <= 2 ? 'New' : s === 3 ? 'Packing' : s === 4 ? 'On the way' : 'Delivered')

export const ORDERS: Order[] = [
  { id: 'KP-1047', shop: 'TM', design: 'kasavu', item: 'Kasavu tees', pcs: 100, amt: 26000, via: 'Lorry', placed: 'Today · Shop link', fromLink: true, stage: 0,
    times: ['16 Dec, 9:20 AM'], next: ['', 'From stock', 'From stock', 'Ready by 6:00 PM', 'Lorry · today 7:00 PM', 'Expected tomorrow'], prog: 'New · from stock, ready 6 PM', pay: 'UPI link sent · not paid yet' },
  { id: 'KP-1045', shop: 'FH', design: 'navy', item: 'Polo tees', pcs: 120, amt: 38400, via: 'DTDC courier', placed: 'Yesterday, 4:15 PM', stage: 4,
    times: ['15 Dec, 4:15 PM', 'From stock', 'From stock', '15 Dec, 6:00 PM', '16 Dec, 9:00 AM · DTDC · tracking 74120391'], next: ['', '', '', '', '', 'Expected 17 Dec'], prog: 'On the way · DTDC', pay: 'Credit · due 29 Dec' },
  { id: 'KP-1044', shop: 'RG', design: 'formal', item: 'Formal shirts', pcs: 60, amt: 16800, via: 'Bus parcel', placed: 'Yesterday, 11:02 AM', stage: 3,
    times: ['15 Dec, 11:02 AM', '15 Dec, 3:30 PM', '16 Dec, 10:00 AM'], next: ['', '', '', 'Now · ready by 4:00 PM', 'Bus parcel · today 4:30 PM', 'Expected tomorrow'], prog: 'Packing · ready 4 PM', pay: 'Paid · UPI · 15 Dec' },
  { id: 'KP-1042', shop: 'TM', design: 'navy', item: 'Navy polo', pcs: 100, amt: 32000, via: 'Lorry', placed: 'Sat, 12 Dec', stage: 3,
    times: ['12 Dec, 5:40 PM', '14 Dec, 11:00 AM', '15 Dec, 4:00 PM'], next: ['', '', '', 'Now · ready tomorrow', 'Lorry · 17 Dec', 'Expected 18 Dec'], prog: 'Packing · ready tomorrow', pay: 'Credit · 14 days after delivery' },
  { id: 'KP-1041', shop: 'SP', design: 'olive', item: 'Olive crew tees', pcs: 60, amt: 14400, via: 'DTDC courier', placed: 'Fri, 11 Dec', stage: 4,
    times: ['11 Dec, 12:30 PM', '12 Dec, 10:00 AM', '14 Dec, 3:00 PM', '15 Dec, 5:00 PM', '16 Dec, 10:30 AM · DTDC · tracking 74120402'], next: ['', '', '', '', '', 'Expected tomorrow'], prog: 'Sent today · DTDC', pay: 'Paid · UPI · 11 Dec' },
  { id: 'KP-1046', shop: 'SP', design: 'printed', item: 'Printed tees', pcs: 80, amt: 18400, via: 'Bus parcel', placed: 'Yesterday · Shop link', fromLink: true, stage: 5,
    times: ['15 Dec, 10:10 AM', 'From stock', 'From stock', '15 Dec, 1:00 PM', '15 Dec, 4:30 PM · Bus parcel', '16 Dec, 9:40 AM · received by shop'], next: [], prog: 'Delivered today · Due Fri', pay: '₹18,400 due Fri, 18 Dec', due: 18400 },
  { id: 'KP-1043', shop: 'FH', design: 'denim', item: 'Denim shirts', pcs: 80, amt: 38400, via: 'DTDC courier', placed: 'Thu, 26 Nov', stage: 5,
    times: ['26 Nov, 10:20 AM', '27 Nov', '28 Nov', '29 Nov, 5:00 PM', '30 Nov · DTDC · tracking 74120338', '2 Dec, 12:40 PM · received by shop'], next: [], prog: 'Delivered 2 Dec · ₹18,400 due', pay: '₹20,000 paid · ₹18,400 due today', payTone: 'r', due: 18400 },
  { id: 'KP-1040', shop: 'RG', design: 'formal', item: 'Formal shirts', pcs: 120, amt: 33600, via: 'Bus parcel', placed: 'Tue, 24 Nov', stage: 5,
    times: ['24 Nov, 2:15 PM', '25 Nov', '26 Nov', '27 Nov, 4:00 PM', '27 Nov, 4:30 PM · Bus parcel', '28 Nov, 11:00 AM · received by shop'], next: [], prog: 'Delivered 28 Nov · Overdue', pay: '₹6,300 paid · ₹27,300 overdue', payTone: 'r', due: 27300 },
  { id: 'KP-1036', shop: 'TM', design: 'printed', item: 'Printed tees', pcs: 80, amt: 18400, via: 'Lorry', placed: 'Wed, 18 Nov', stage: 5,
    times: ['18 Nov, 9:45 AM', 'From stock', 'From stock', '19 Nov, 11:00 AM', '19 Nov, 6:00 PM · Lorry', '20 Nov, 10:30 AM · received by shop'], next: [], prog: 'Delivered 20 Nov · Paid', pay: 'Paid · UPI · 24 Nov', payTone: 'g' },
  { id: 'KP-1031', shop: 'FH', design: 'navy', item: 'Polo tees', pcs: 100, amt: 32000, via: 'DTDC courier', placed: 'Sun, 8 Nov', stage: 5,
    times: ['8 Nov, 6:10 PM', '9 Nov', '10 Nov', '10 Nov, 5:00 PM', '10 Nov · DTDC · tracking 74118870', '11 Nov, 1:20 PM · received by shop'], next: [], prog: 'Delivered 11 Nov · Paid', pay: 'Paid · UPI · 20 Nov', payTone: 'g' },
]

export const nowTime = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?(am|pm)/i, (m) => ' ' + m.trim().toUpperCase())

// Stock by size, design code, pcs sold this month and pieces being made.
export const STOCK: Record<DesignId, { code: string; type: string; cloth: string; sold: number; perWeek: number; tag?: string; sizes: Record<string, number>; making?: { pcs: number; stage: number; ready: string } }> = {
  navy: { code: 'KP-D012', type: 'Polo tees', cloth: 'Cotton pique', sold: 320, perWeek: 140, tag: 'Best seller', sizes: { S: 40, M: 62, L: 50, XL: 24, XXL: 30 }, making: { pcs: 100, stage: 0, ready: '19 Dec' } },
  kasavu: { code: 'KP-D007', type: 'Kasavu tees', cloth: 'Cotton slub', sold: 280, perWeek: 120, tag: 'Kerala special', sizes: { S: 55, M: 80, L: 70, XL: 45 } },
  olive: { code: 'KP-D009', type: 'Crew tees', cloth: 'Cotton jersey', sold: 190, perWeek: 80, sizes: { S: 35, M: 42, L: 18, XL: 30 }, making: { pcs: 80, stage: 1, ready: '18 Dec' } },
  printed: { code: 'KP-D021', type: 'Printed tees', cloth: 'Cotton jersey', sold: 150, perWeek: 60, tag: 'New', sizes: { S: 48, M: 60, L: 52, XL: 40 } },
  formal: { code: 'KP-D015', type: 'Formal shirts', cloth: 'Cotton poplin', sold: 120, perWeek: 50, sizes: { M: 30, L: 36, XL: 32 } },
  denim: { code: 'KP-D023', type: 'Denim shirts', cloth: 'Light denim', sold: 80, perWeek: 30, tag: 'New', sizes: { M: 34, L: 40, XL: 36, XXL: 30 } },
}
export const LOW = 30
export const PROD_STAGES = ['Cutting', 'Stitching', 'Packing']
export const monthOf = (o: Order) => /Dec|Today|Yesterday|Just now/.test(o.placed) || /^(Sat|Fri|Thu|Wed|Tue|Mon|Sun), \d+ Dec/.test(o.placed)

// Kerala's 14 districts, used in onboarding and Settings.
export const DISTRICTS = [
  'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam',
  'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod',
]
