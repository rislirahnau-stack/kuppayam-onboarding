import { useState } from 'react'
import { Download, Right } from './icons'
import SalesChart from './Chart'
import { pic, DESIGNS, MONTH_SALES, SHOPS, STOCK, inr, type DesignId, type Order, type ShopId } from './data'

/* Figma "✅ FINAL pages": 16 My sales. Numbers are sample data. */

type Range = 'month' | 'last' | 'year'
const K: Record<Range, { label: string; sales: number; target: number; pcs: number; orders: number; shops: string; shopsSub: string }> = {
  month: { label: '1 – 16 December', sales: 286000, target: 350000, pcs: 1240, orders: 31, shops: '4', shopsSub: 'of 7 shops · 3 need follow up' },
  last: { label: 'November', sales: 360000, target: 350000, pcs: 1520, orders: 38, shops: '6', shopsSub: 'of 7 shops' },
  year: { label: 'January – December', sales: 3140000, target: 3600000, pcs: 13600, orders: 342, shops: '7', shopsSub: 'of 7 shops' },
}
const lakh = (n: number) => (n >= 1000000 ? `₹${(n / 100000).toFixed(1).replace('.0', '')}L` : inr(n))

type Props = { orders: Order[]; open: number; toGet: number; got: number; say: (t: string) => void; follow: () => void }

export default function Sales({ orders, open, toGet, got, say, follow }: Props) {
  const [range, setRange] = useState<Range>('month')
  const k = K[range]
  const pct = Math.round((k.sales / k.target) * 100)
  const gap = 350000 - 286000
  const shopSales = (['FH', 'TM', 'RG', 'SP'] as ShopId[]).map((id) => ({ id, amt: (MONTH_SALES[id] ?? 0) + orders.filter((o) => o.shop === id && o.placed === 'Just now').reduce((a, o) => a + o.amt, 0) })).sort((a, b) => b.amt - a.amt)
  const topShop = Math.max(...shopSales.map((s) => s.amt), 1)
  const designs = (Object.keys(STOCK) as DesignId[]).sort((a, b) => STOCK[b].sold - STOCK[a].sold).slice(0, 4)
  const topD = STOCK[designs[0]].sold

  const download = () => {
    const rows = [['Shop', 'Place', 'Sales this month (₹)'], ...shopSales.map((s) => [SHOPS[s.id].name, SHOPS[s.id].place, String(s.amt)]), [], ['Design', 'Pcs sold this month'], ...designs.map((d) => [DESIGNS[d].name, String(STOCK[d].sold)])]
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kuppayam-sales-december.csv'; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    say('Sales report downloaded as a CSV file (sample data).')
  }

  return (
    <div className="pz">
      <div className="db-range">
        <span>{k.label}</span>
        <div className="bar-r">
          <div className="db-tabs" role="tablist" aria-label="Time range">
            {([['month', 'This month'], ['last', 'Last month'], ['year', 'This year']] as [Range, string][]).map(([r, l]) => (
              <button key={r} role="tab" aria-selected={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{l}</button>
            ))}
          </div>
          <button className="ghost" onClick={download}><Download size={16} /> Download report</button>
        </div>
      </div>

      <section className="db-kpis k4" key={range}>
        <div className="kpi"><span className="kh">Sales</span><b>{lakh(k.sales)}</b><em>{pct}% of {lakh(k.target).replace('₹3,50,000', '₹3.5L')} target</em></div>
        <div className="kpi"><span className="kh">Pcs sold</span><b>{k.pcs.toLocaleString('en-IN')} pcs</b><em>≈ {Math.round(k.pcs / 12).toLocaleString('en-IN')} dozen · from 6 designs</em></div>
        <div className="kpi"><span className="kh">Orders</span><b>{k.orders}</b><em>Avg {inr(Math.round(k.sales / k.orders / 10) * 10)} per order</em></div>
        <div className="kpi"><span className="kh">Shops ordered</span><b>{k.shops}</b><em>{k.shopsSub}</em></div>
      </section>

      <div className="sl2">
        <SalesChart />
        <section className="dcard tgt">
          <div className="tgh"><span className="tic2" aria-hidden="true"><i /></span><div><h2>December target</h2><p>15 days left</p></div></div>
          <div className="tgv"><b>{inr(286000)}</b><span>of {inr(350000)}</span></div>
          <span className="tbar"><i style={{ width: '82%' }} /></span>
          <div className="tgl"><span className="o">82% done</span><span className="mut">{inr(gap)} to go</span></div>
          <div className="tg3">
            <div><span>Received</span><b className="g">{inr(got)}</b></div>
            <div><span>Still to collect</span><b className="o">{inr(toGet)}</b></div>
            <div><span>Orders open</span><b>{open}</b></div>
          </div>
          <div className="tgtip">
            <span>To reach the target</span>
            <b>{inr(Math.round(gap / 15 / 10) * 10)} sales per day</b>
            <p>Send new designs to the 3 follow-up shops. One good order can close the gap.</p>
            <button className="lnk2" onClick={follow}>See follow-up shops <Right size={14} /></button>
          </div>
        </section>
      </div>

      <div className="sl2 eq">
        <section className="dcard tops">
          <div className="ch"><div><h2>Top shops</h2><p>This month · sales</p></div></div>
          <ul>{shopSales.map((s, i) => <li key={s.id}><span className="ini">{s.id}</span><div><span className="rw"><b>{SHOPS[s.id].name}</b><b>{inr(s.amt)}</b></span><span className={`hb${i === 0 ? ' o' : ''}`}><i style={{ width: `${(s.amt / topShop) * 100}%` }} /></span></div></li>)}</ul>
        </section>
        <section className="dcard tops">
          <div className="ch"><div><h2>Top designs</h2><p>This month · pcs sold</p></div></div>
          <ul>{designs.map((d, i) => <li key={d}><img src={pic(DESIGNS[d].img, 'dash')} alt="" width={34} height={34} /><div><span className="rw"><b>{DESIGNS[d].name}</b><b>{STOCK[d].sold} pcs</b></span><span className={`hb${i === 0 ? ' o' : ''}`}><i style={{ width: `${(STOCK[d].sold / topD) * 100}%` }} /></span></div></li>)}</ul>
        </section>
      </div>
    </div>
  )
}
