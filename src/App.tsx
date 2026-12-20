import { useEffect, useMemo, useState } from 'react'

type Language = 'en' | 'bg' | 'de'
type Currency = 'USD' | 'EUR' | 'GBP' | 'BGN'

const copy = {
  en: {
    language: 'Language',
    currency: 'Currency',
    start: 'Campaign Start',
    end: 'Campaign End',
    revenue: 'Total Revenue',
    order: 'Avg. Order Value',
    leadRate: 'Lead Response Rate',
    prospectRate: 'Prospect Response Rate',
    prospects: 'Prospects',
    leads: 'Leads',
    customers: 'Customers',
    month: 'Month',
    people: 'people',
    flag: '🇺🇸',
    name: 'LeadPredictor',
    dateError: 'The campaign end date must be after its start date.',
  },
  bg: {
    language: 'Език',
    currency: 'Валута',
    start: 'Начало на кампанията',
    end: 'Край на кампанията',
    revenue: 'Общ оборот',
    order: 'Средна стойност на поръчка',
    leadRate: 'Процент отговори от потенциални клиенти',
    prospectRate: 'Процент отговори от контакти',
    prospects: 'Контакти',
    leads: 'Потенциални клиенти',
    customers: 'Клиенти',
    month: 'Месец',
    people: 'души',
    flag: '🇧🇬',
    name: 'LeadPredictor',
    dateError: 'Крайната дата трябва да е след началната дата.',
  },
  de: {
    language: 'Sprache',
    currency: 'Währung',
    start: 'Kampagnenstart',
    end: 'Kampagnenende',
    revenue: 'Gesamtumsatz',
    order: 'Durchschnittlicher Bestellwert',
    leadRate: 'Antwortrate potenzieller Kunden',
    prospectRate: 'Antwortrate von Kontakten',
    prospects: 'Kontakte',
    leads: 'Interessenten',
    customers: 'Kunden',
    month: 'Monat',
    people: 'Personen',
    flag: '🇩🇪',
    name: 'LeadPredictor',
    dateError: 'Das Kampagnenende muss nach dem Kampagnenstart liegen.',
  },
} satisfies Record<Language, Record<string, string>>

const currencyOptions: { value: Currency; label: Record<Language, string>; symbol: string }[] = [
  { value: 'USD', label: { en: 'US Dollar', bg: 'Щатски долар', de: 'US-Dollar' }, symbol: '$' },
  { value: 'EUR', label: { en: 'Euro', bg: 'Евро', de: 'Euro' }, symbol: '€' },
  { value: 'GBP', label: { en: 'British Pound', bg: 'Британска лира', de: 'Britisches Pfund' }, symbol: '£' },
  { value: 'BGN', label: { en: 'Bulgarian Lev', bg: 'Български лев', de: 'Bulgarischer Lew' }, symbol: 'лв' },
]

function FunnelIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M5 6h22a2 2 0 0 1 1.5 3.3L19 20v6a1.5 1.5 0 0 1-2.2 1.3l-4-2.2a1.5 1.5 0 0 1-.8-1.3v-3.7L3.5 9.3A2 2 0 0 1 5 6Z" fill="currentColor" />
    </svg>
  )
}

function MetricIcon({ type }: { type: 'folder' | 'person' | 'trophy' }) {
  if (type === 'folder') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.8A1.8 1.8 0 0 1 4.8 5h4l2 2h8.4A1.8 1.8 0 0 1 21 8.8v8.4a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 17.2V6.8Zm3 4v1.8h12v-1.8H6Z" fill="currentColor" /></svg>
  }
  if (type === 'person') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.1 0-7 2.1-7 4.3V20h14v-1.7c0-2.2-2.9-4.3-7-4.3Z" fill="currentColor" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v2h3v2c0 3-1.7 5.2-4.7 5.8a6.6 6.6 0 0 1-4.3 2.8V18h4v3H7v-3h4v-2.4a6.6 6.6 0 0 1-4.3-2.8C3.7 12.2 2 10 2 7V5h3V3Zm0 4H4c0 1.8.8 3 2.2 3.6A8.6 8.6 0 0 1 5 7Zm14 0a8.6 8.6 0 0 1-1.2 3.6C19.2 10 20 8.8 20 7h-1Z" fill="currentColor" /></svg>
}

function App() {
  const [language, setLanguage] = useState<Language>('bg')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [startDate, setStartDate] = useState('2026-05-08')
  const [endDate, setEndDate] = useState('2026-11-04')
  const [revenue, setRevenue] = useState(10000)
  const [orderValue, setOrderValue] = useState(1000)
  const [leadRate, setLeadRate] = useState(40)
  const [prospectRate, setProspectRate] = useState(20)
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null)
  const [compactChart, setCompactChart] = useState(() => window.innerWidth <= 680)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    const updateChartLayout = () => setCompactChart(window.innerWidth <= 680)
    window.addEventListener('resize', updateChartLayout)
    return () => window.removeEventListener('resize', updateChartLayout)
  }, [])

  const t = copy[language]
  const activeCurrency = currencyOptions.find((option) => option.value === currency)!
  const campaignValid = new Date(endDate) > new Date(startDate)
  const customerCount = orderValue > 0 ? Math.ceil(revenue / orderValue) : 0
  const leadCount = leadRate > 0 ? Math.ceil((customerCount * 100) / leadRate) : 0
  const prospectCount = prospectRate > 0 ? Math.ceil((leadCount * 100) / prospectRate) : 0
  const months = useMemo(() => {
    if (!campaignValid) return []
    const start = new Date(`${startDate}T00:00:00`)
    const end = new Date(`${endDate}T00:00:00`)
    const count = Math.max(1, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth())
    return Array.from({ length: Math.min(count, 24) }, (_, index) => {
      const progress = (index + 1) / count
      return {
        month: index + 1,
        prospects: Math.round(prospectCount * progress),
        leads: Math.round(leadCount * progress),
        customers: Math.round(customerCount * progress),
      }
    })
  }, [campaignValid, customerCount, endDate, leadCount, prospectCount, startDate])

  const numberLocale = language === 'bg' ? 'bg-BG' : language === 'de' ? 'de-DE' : 'en-US'
  const formatMoney = (value: number) => new Intl.NumberFormat(numberLocale, {
    maximumFractionDigits: 0,
  }).format(value)

  const axisMax = 130
  const chartTicks = [0, 20, 40, 60, 80, 100, 120]
  const barWidth = (value: number) => (Math.min(value, axisMax) / axisMax) * chartWidth
  const chartWidth = 440
  const top = compactChart ? 8 : 14
  const rowGap = compactChart ? 31 : 51
  const barHeight = compactChart ? 23 : 39
  const chartBottom = top + Math.max(1, months.length) * rowGap - 4
  const chartHeight = chartBottom + 32
  const selectedMonth = hoveredMonth === null ? null : months[hoveredMonth]

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label={t.name}>
          <span className="brand-mark"><FunnelIcon /></span>
          <span className="brand-name"><strong>Lead</strong>Predictor</span>
        </a>

        <section className="settings-panel" aria-label="Campaign settings">
          <label className="field">
            <span className="field-label">{t.language}</span>
            <span className="select-wrap">
              <span className="flag" aria-hidden="true">{t.flag}</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t.language}>
                <option value="en">English</option>
                <option value="bg">Български</option>
                <option value="de">Deutsch</option>
              </select>
            </span>
          </label>

          <label className="field">
            <span className="field-label">{t.currency}</span>
            <span className="select-wrap currency-select">
              <span className="currency-symbol">{activeCurrency.symbol}</span>
              <select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)} aria-label={t.currency}>
                {currencyOptions.map((option) => <option key={option.value} value={option.value}>{option.label[language]}</option>)}
              </select>
            </span>
          </label>

          <label className="field">
            <span className="field-label">{t.start}</span>
            <input className="text-input date-input" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </label>

          <label className="field">
            <span className="field-label">{t.end}</span>
            <input className="text-input date-input" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </label>

          <label className="field">
            <span className="field-label">{t.revenue}</span>
            <span className="input-with-prefix">
              <span>{activeCurrency.symbol}</span>
              <input className="text-input" type="number" min="0" value={revenue} onChange={(event) => setRevenue(Math.max(0, Number(event.target.value)))} />
            </span>
          </label>

          <label className="field">
            <span className="field-label">{t.order}</span>
            <span className="input-with-prefix">
              <span>{activeCurrency.symbol}</span>
              <input className="text-input" type="number" min="0" value={orderValue} onChange={(event) => setOrderValue(Math.max(0, Number(event.target.value)))} />
            </span>
          </label>
        </section>
      </aside>

      <section className="dashboard">
        <section className="overview-panel panel">
          <div className="chart-area">
            <svg className="forecast-chart" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label={`${t.prospects}, ${t.leads}, and ${t.customers} campaign forecast`}>
              {chartTicks.map((tick) => {
                const x = (tick / axisMax) * chartWidth
                return (
                  <g key={tick}>
                    <line x1={x} y1="0" x2={x} y2={chartBottom} className="grid-line" />
                    <line x1={x} y1={chartBottom + 6} x2={x} y2={chartBottom + 10} className="tick-line" />
                    <text x={x} y={chartBottom + 22} textAnchor="middle" className="axis-label">{tick} {t.people}</text>
                  </g>
                )
              })}
              {months.map((month, index) => {
                const y = top + index * rowGap
                return (
                  <g
                    key={month.month}
                    className="chart-row"
                    onMouseEnter={() => setHoveredMonth(index)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onFocus={() => setHoveredMonth(index)}
                    onBlur={() => setHoveredMonth(null)}
                    tabIndex={0}
                    aria-label={`${t.month} ${month.month}: ${month.prospects} ${t.prospects}, ${month.leads} ${t.leads}, ${month.customers} ${t.customers}`}
                  >
                    <line x1="0" y1={y + barHeight + 4} x2={chartWidth} y2={y + barHeight + 4} className="row-line" />
                    <text x="-10" y={y + barHeight / 2 + 4} textAnchor="end" className="month-label">{month.month}</text>
                    <rect x="0" y={y} width={barWidth(month.prospects)} height={barHeight} className="bar-prospects" />
                    <rect x="0" y={y + 5} width={barWidth(month.leads)} height={barHeight - 10} className="bar-leads" />
                    <rect x="0" y={y + 9} width={barWidth(month.customers)} height={barHeight - 18} className="bar-customers" />
                  </g>
                )
              })}
              <text transform={`translate(-13 ${chartBottom / 2}) rotate(-90)`} textAnchor="middle" className="axis-title">{t.month}</text>
              {selectedMonth && (
                <g className="chart-tooltip" transform={`translate(${Math.min(chartWidth - 116, Math.max(8, (selectedMonth.prospects / axisMax) * chartWidth + 12))} ${Math.max(4, top + hoveredMonth! * rowGap - 7)})`}>
                  <rect width="108" height="59" rx="3" />
                  <text x="8" y="15">{t.month} #{selectedMonth.month}</text>
                  <text x="8" y="29">{t.prospects}: {selectedMonth.prospects}</text>
                  <text x="8" y="42">{t.leads}: {selectedMonth.leads}</text>
                  <text x="8" y="55">{t.customers}: {selectedMonth.customers}</text>
                </g>
              )}
            </svg>
          </div>

          <div className="metric-list">
            <MetricCard type="folder" title={t.prospects} value={prospectCount} percentage={prospectCount > 0 ? 100 : 0} formatMoney={formatMoney} />
            <MetricCard type="person" title={t.leads} value={leadCount} percentage={prospectCount > 0 ? (leadCount / prospectCount) * 100 : 0} formatMoney={formatMoney} />
            <MetricCard type="trophy" title={t.customers} value={customerCount} percentage={prospectCount > 0 ? (customerCount / prospectCount) * 100 : 0} formatMoney={formatMoney} />
          </div>
        </section>

        <section className="rates-panel panel" aria-label="Response rates">
          <RateSlider label={t.leadRate} value={leadRate} onChange={setLeadRate} />
          <RateSlider label={t.prospectRate} value={prospectRate} onChange={setProspectRate} />
        </section>
        {!campaignValid && <p className="date-error" role="alert">{t.dateError}</p>}
      </section>
    </main>
  )
}

function MetricCard({
  type,
  title,
  value,
  percentage,
  formatMoney,
}: {
  type: 'folder' | 'person' | 'trophy'
  title: string
  value: number
  percentage: number
  formatMoney: (value: number) => string
}) {
  return (
    <article className={`metric-card metric-${type}`}>
      <div className="metric-heading">
        <span className="metric-icon"><MetricIcon type={type} /></span>
        <h2>{title}</h2>
        <span className="metric-percent">{Number.isInteger(percentage) ? percentage : percentage.toFixed(1)}%</span>
      </div>
      <p className="metric-value">{formatMoney(value)}</p>
      <div className="metric-track" aria-label={`${percentage.toFixed(1)} percent of prospects`}>
        <span style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }} />
      </div>
    </article>
  )
}

function RateSlider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="rate-control">
      <span className="rate-label">{label}</span>
      <input
        type="range"
        min="1"
        max="100"
        step="1"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--range-progress': `${((value - 1) / 99) * 100}%` } as React.CSSProperties}
        aria-label={label}
      />
      <span className="rate-value">{value.toFixed(2)}%</span>
    </label>
  )
}

export default App
