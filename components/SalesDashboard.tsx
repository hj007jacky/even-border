import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
  ReferenceLine,
} from 'recharts';
import SalesFunnelChart from './SalesFunnelChart';
import type { SalesFunnel } from '../types';

type DateRange = { from: string; to: string };

const CARD_STYLE = 'bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700';
const TITLE_STYLE = 'text-lg font-bold text-gray-800 dark:text-white';

const formatDateInputValue = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const clampDateInputValue = (value: string, maxValue: string): string => {
  if (!value) return value;
  return value > maxValue ? maxValue : value;
};

const hashString = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const mulberry32 = (seed: number) => {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const formatCurrency = (n: number): string => {
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 }).format(n);
};

const formatPercent = (n: number): string => {
  return `${(n * 100).toFixed(1)}%`;
};

const useLocalDateRange = (): [DateRange, (next: DateRange) => void, string] => {
  const today = formatDateInputValue(new Date());
  const initialFrom = formatDateInputValue(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [range, setRange] = useState<DateRange>({ from: initialFrom, to: today });

  const safeSet = (next: DateRange) => {
    const nextFrom = clampDateInputValue(next.from, today);
    const nextTo = clampDateInputValue(next.to, today);
    const from = nextFrom && nextTo && nextFrom > nextTo ? nextTo : nextFrom;
    const to = nextFrom && nextTo && nextFrom > nextTo ? nextFrom : nextTo;
    setRange({ from, to });
  };

  return [range, safeSet, today];
};

const DateRangeFilter: React.FC<{
  range: DateRange;
  onChange: (next: DateRange) => void;
  today: string;
}> = ({ range, onChange, today }) => {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-[11px] font-bold text-gray-500">时间:</span>
      <input
        type="date"
        value={range.from}
        onChange={(e) => onChange({ ...range, from: e.target.value })}
        max={range.to || today}
        className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-2 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
      />
      <span className="text-[11px] font-bold text-gray-500">-</span>
      <input
        type="date"
        value={range.to}
        onChange={(e) => onChange({ ...range, to: e.target.value })}
        max={today}
        className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-2 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
      />
    </div>
  );
};

const DashboardCard: React.FC<{
  title: string;
  right?: React.ReactNode;
  className?: string;
  children: (range: DateRange, seedKey: string) => React.ReactNode;
}> = ({ title, right, className, children }) => {
  const [range, setRange, today] = useLocalDateRange();
  const seedKey = `${title}|${range.from}|${range.to}`;
  return (
    <div className={`${CARD_STYLE} ${className ?? ''}`}>
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-2">
          <div className={TITLE_STYLE}>{title}</div>
          <DateRangeFilter range={range} onChange={setRange} today={today} />
        </div>
        {right}
      </div>
      <div className="mt-4">{children(range, seedKey)}</div>
    </div>
  );
};

const RingGauge: React.FC<{ value: number; label: string }> = ({ value, label }) => {
  const pct = Math.max(0, Math.min(1, value));
  const data = useMemo(() => [{ name: '完成', value: pct }, { name: '剩余', value: 1 - pct }], [pct]);
  return (
    <div className="flex items-center gap-3">
      <div className="h-20 w-20">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" startAngle={90} endAngle={-270} innerRadius={26} outerRadius={38} paddingAngle={1}>
              <Cell fill="#3b82f6" />
              <Cell fill="rgba(148, 163, 184, 0.25)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div>
        <div className="text-xs font-bold text-gray-500">{label}</div>
        <div className="text-xl font-black text-gray-800 dark:text-white">{formatPercent(pct)}</div>
      </div>
    </div>
  );
};

const RingGaugeText: React.FC<{ value: number; label: string; valueText: string; color?: string }> = ({ value, label, valueText, color }) => {
  const pct = Math.max(0, Math.min(1, value));
  const data = useMemo(() => [{ name: '完成', value: pct }, { name: '剩余', value: 1 - pct }], [pct]);
  return (
    <div className="flex items-center gap-3">
      <div className="h-20 w-20">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" startAngle={90} endAngle={-270} innerRadius={26} outerRadius={38} paddingAngle={1}>
              <Cell fill={color ?? '#3b82f6'} />
              <Cell fill="rgba(148, 163, 184, 0.25)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div>
        <div className="text-xs font-bold text-gray-500">{label}</div>
        <div className="text-xl font-black text-gray-800 dark:text-white">{valueText}</div>
      </div>
    </div>
  );
};

const SalesDashboard: React.FC = () => {
  const [coreYear, setCoreYear] = useState(String(new Date().getFullYear()));
  const [coreDept, setCoreDept] = useState('全部门');
  const [trendYear, setTrendYear] = useState(String(new Date().getFullYear()));
  const [trendDept, setTrendDept] = useState('全部门');
  const [trendEmp, setTrendEmp] = useState('全部门');
  const [gapYear, setGapYear] = useState(String(new Date().getFullYear()));
  const [forecastYear, setForecastYear] = useState(String(new Date().getFullYear()));
  const [forecastQuarter, setForecastQuarter] = useState<'全年' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('全年');
  const [rankYear, setRankYear] = useState(String(new Date().getFullYear()));
  const [rankDept, setRankDept] = useState('全部门');
  const [funnelYear, setFunnelYear] = useState(String(new Date().getFullYear()));
  const [funnelQuarter, setFunnelQuarter] = useState<'全年' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('全年');
  const [funnelMonth, setFunnelMonth] = useState<string>('全部');
  const [top20Year, setTop20Year] = useState(String(new Date().getFullYear()));
  const [top20Quarter, setTop20Quarter] = useState<'全年' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('全年');
  const [top20Month, setTop20Month] = useState<string>('全部');
  const [top20Sort, setTop20Sort] = useState<'sales' | 'contribution' | 'change' | 'order' | 'orderChange'>('sales');
  const [matrixYear, setMatrixYear] = useState(String(new Date().getFullYear()));
  const [matrixQuarter, setMatrixQuarter] = useState<'全年' | 'Q1' | 'Q2' | 'Q3' | 'Q4'>('全年');
  const [matrixMonth, setMatrixMonth] = useState<string>('全部');
  const [matrixDept, setMatrixDept] = useState('全部门');
  const [matrixEmp, setMatrixEmp] = useState('全部门');
  const [behaviorDept, setBehaviorDept] = useState('全部门');
  const [behaviorEmp, setBehaviorEmp] = useState('全部门');
  const [insightCustomerType, setInsightCustomerType] = useState<'全部' | '新客户' | '老客户'>('全部');
  const [insightDept, setInsightDept] = useState('全部门');
  const [insightEmp, setInsightEmp] = useState('全部门');
  const [plCustomerType, setPlCustomerType] = useState<'全部' | '新客户' | '老客户'>('全部');
  const [plDept, setPlDept] = useState('全部门');
  const [plEmp, setPlEmp] = useState('全部门');
  const [indCustomerType, setIndCustomerType] = useState<'全部' | '新客户' | '老客户'>('全部');
  const [indDept, setIndDept] = useState('全部门');
  const [indEmp, setIndEmp] = useState('全部门');
  const departments = ['全部门', '事业部A', '事业部B', '事业部C', '事业部D'];
  const yearOptions = useMemo(() => {
    const y = new Date().getFullYear();
    return Array.from({ length: 10 }, (_, i) => String(y - i));
  }, []);
  const quarterOptions: Array<'全年' | 'Q1' | 'Q2' | 'Q3' | 'Q4'> = useMemo(() => ['全年', 'Q1', 'Q2', 'Q3', 'Q4'], []);
  const monthOptions = useMemo(() => ['全部', ...Array.from({ length: 12 }, (_, i) => String(i + 1))], []);
  const employeesMap: Record<string, string[]> = {
    全部门: ['全部门', '员工1', '员工2', '员工3'],
    事业部A: ['全部门', '方丽', '徐骏', '顾敏'],
    事业部B: ['全部门', '凌之源', '王维', '赵曼'],
    事业部C: ['全部门', '相海滨', '安凯', '李丽'],
    事业部D: ['全部门', '韩加和', '周强', '吴磊'],
  };
  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">销售看板</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>核心KPI</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={coreYear}
                  onChange={(e) => setCoreYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">部门:</span>
                <select
                  value={coreDept}
                  onChange={(e) => setCoreDept(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {(() => {
              const seedKey = `核心KPI|${coreYear}|${coreDept}`;
              const rand = mulberry32(hashString(seedKey));
              const deptFactor = coreDept === '全部门' ? 1 : 0.85 + (hashString(coreDept) % 31) / 100;
              const salesAchievement = 0.6 + rand() * 0.38;
              const collectionRate = 0.52 + rand() * 0.43;
              const orderConversion = 0.14 + rand() * 0.26;
              const salesTarget = (9_500_000 + rand() * 5_500_000) * deptFactor;
              const salesActual = salesTarget * salesAchievement;

              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <RingGauge value={salesAchievement} label="销售额达成率" />
                    <div className="mt-2 text-[11px] font-bold text-gray-500">
                      {formatCurrency(salesActual)} / {formatCurrency(salesTarget)}
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-gray-700/40 overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${salesAchievement * 100}%` }} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <RingGauge value={collectionRate} label="回款率" />
                    <div className="mt-2 text-[11px] font-bold text-gray-500">回款进度</div>
                    <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-gray-700/40 overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${collectionRate * 100}%` }} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <RingGauge value={orderConversion} label="订单转化率" />
                    <div className="mt-2 text-[11px] font-bold text-gray-500">询价→订单</div>
                    <div className="mt-2 h-2 rounded-full bg-gray-100 dark:bg-gray-700/40 overflow-hidden">
                      <div className="h-full bg-violet-500" style={{ width: `${orderConversion * 100}%` }} />
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>销售额（同比/环比）</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={trendYear}
                  onChange={(e) => setTrendYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">部门:</span>
                <select
                  value={trendDept}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTrendDept(next);
                    const list = employeesMap[next] ?? employeesMap['全部门'];
                    if (!list.includes(trendEmp)) setTrendEmp('全部门');
                  }}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">员工:</span>
                <select
                  value={trendEmp}
                  onChange={(e) => setTrendEmp(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {(employeesMap[trendDept] ?? employeesMap['全部门']).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4 h-[320px]">
            {(() => {
              const yearNum = Number(trendYear);
              const seedKey = `sales_trend|${trendYear}|${trendDept}|${trendEmp}`;
              const rand = mulberry32(hashString(seedKey));
              const deptFactor = trendDept === '全部门' ? 1 : 0.88 + (hashString(trendDept) % 23) / 100;
              const empFactor = trendEmp === '全部门' ? 1 : 0.9 + (hashString(trendEmp) % 19) / 100;
              const factor = deptFactor * empFactor;

              const lastYearSeedKey = `sales_trend|${yearNum - 1}|${trendDept}|${trendEmp}`;
              const randLast = mulberry32(hashString(lastYearSeedKey));

              const salesByMonth = Array.from({ length: 12 }, (_, i) => {
                const season = 1 + Math.sin(((i + 1) / 12) * Math.PI * 2) * 0.22;
                const noise = 0.82 + rand() * 0.5;
                const salesW = (260 + rand() * 760) * season * noise * factor;
                const lastSeason = 1 + Math.sin(((i + 1) / 12) * Math.PI * 2) * 0.2;
                const lastNoise = 0.84 + randLast() * 0.48;
                const lastW = (250 + randLast() * 730) * lastSeason * lastNoise * factor;
                return { salesW, lastW };
              });

              const data = salesByMonth.map((row, i) => {
                const prev = salesByMonth[i - 1];
                const yoy = row.lastW === 0 ? null : ((row.salesW - row.lastW) / row.lastW) * 100;
                const mom = !prev || prev.salesW === 0 ? null : ((row.salesW - prev.salesW) / prev.salesW) * 100;
                return {
                  month: `${i + 1}月`,
                  salesW: Number(row.salesW.toFixed(1)),
                  yoy: yoy == null ? null : Number(yoy.toFixed(2)),
                  mom: mom == null ? null : Number(mom.toFixed(2)),
                };
              });

              const TrendTooltip: React.FC<any> = ({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as { salesW?: number; yoy?: number | null; mom?: number | null } | undefined;
                if (!row) return null;
                return (
                  <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
                    <div className="label font-bold text-gray-800 dark:text-gray-200 mb-2">{label}</div>
                    <div className="flex justify-between items-center text-gray-700 dark:text-gray-200">
                      <span>销售额:</span>
                      <span className="font-black ml-4">{row.salesW == null ? '-' : `${row.salesW.toFixed(1)}W`}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-600 dark:text-gray-300 mt-1">
                      <span>同比:</span>
                      <span className="font-bold ml-4">{row.yoy == null ? '-' : `${row.yoy.toFixed(2)}%`}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-600 dark:text-gray-300 mt-1">
                      <span>环比:</span>
                      <span className="font-bold ml-4">{row.mom == null ? '-' : `${row.mom.toFixed(2)}%`}</span>
                    </div>
                  </div>
                );
              };

              return (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data} margin={{ top: 8, right: 26, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                    <XAxis dataKey="month" tick={{ fill: '#6b7280' }} fontSize={12} />
                    <YAxis yAxisId="left" tick={{ fill: '#6b7280' }} fontSize={12} tickFormatter={(v) => `${Number(v).toFixed(0)}W`} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#6b7280' }} fontSize={12} unit="%" />
                    <Tooltip content={<TrendTooltip />} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="salesW" name="销售额" fill="#f59e0b" barSize={18} radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="yoy" name="同比" stroke="#3b82f6" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                    <Line yAxisId="right" type="monotone" dataKey="mom" name="环比" stroke="#10b981" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                  </ComposedChart>
                </ResponsiveContainer>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>目标差距（GAP分析）</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={gapYear}
                  onChange={(e) => setGapYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {(() => {
              const seedKey = `gap|${gapYear}`;
              const rand = mulberry32(hashString(seedKey));
              const target = 120 + rand() * 60;
              const won = 55 + rand() * 35;
              const commit = 20 + rand() * 20;
              const risk = 10 + rand() * 20;
              const steps = [
                { name: '已成交', delta: won, color: '#10b981' },
                { name: '高概率商机', delta: commit, color: '#3b82f6' },
                { name: '风险/不确定', delta: -risk, color: '#ef4444' },
              ];
              let cumulative = 0;
              const wf = steps.map((s) => {
                const start = cumulative;
                cumulative += s.delta;
                const offset = s.delta >= 0 ? start : cumulative;
                const value = Math.abs(s.delta);
                return { name: s.name, offset, value, color: s.color };
              });
              const forecast = Math.max(0, cumulative);
              const gap = Math.max(0, target - forecast);
              const summary = [
                { name: '预测', value: forecast, color: '#6366f1' },
                { name: '目标', value: target, color: '#94a3b8' },
                { name: 'GAP', value: gap, color: gap > 0 ? '#f59e0b' : '#10b981' },
              ];

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={wf} margin={{ top: 8, right: 10, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                        <XAxis dataKey="name" tick={{ fill: '#6b7280' }} fontSize={12} />
                        <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
                        <Tooltip formatter={(v: any) => formatCurrency(Number(v) * 1_000_000)} />
                        <Bar dataKey="offset" stackId="a" fill="rgba(0,0,0,0)" />
                        <Bar dataKey="value" stackId="a" radius={[6, 6, 0, 0]}>
                          {wf.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3">
                    {summary.map((s) => (
                      <div key={s.name} className="rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center justify-between">
                        <div className="text-sm font-bold text-gray-700 dark:text-gray-200">{s.name}</div>
                        <div className="text-lg font-black" style={{ color: s.color }}>
                          {formatCurrency(s.value * 1_000_000)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>预测达成</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={forecastYear}
                  onChange={(e) => setForecastYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">季度:</span>
                <select
                  value={forecastQuarter}
                  onChange={(e) => setForecastQuarter(e.target.value as any)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {quarterOptions.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {(() => {
              const seedKey = `forecast|${forecastYear}|${forecastQuarter}`;
              const rand = mulberry32(hashString(seedKey));
              const monthlyAll = Array.from({ length: 12 }, (_, i) => {
                const base = 7 + rand() * 6;
                const season = 1 + Math.sin((i / 12) * Math.PI * 2) * 0.25;
                const actual = base * season * (0.85 + rand() * 0.3);
                const forecast = base * season * (0.95 + rand() * 0.35);
                return { monthIndex: i + 1, month: `${i + 1}月`, actual, forecast };
              });

              const sliced =
                forecastQuarter === '全年'
                  ? monthlyAll
                  : (() => {
                      const q = Number(forecastQuarter.slice(1)) - 1;
                      const start = Math.max(0, q * 3);
                      return monthlyAll.slice(start, start + 3);
                    })();

              const cumulative = sliced.reduce<{ month: string; actualCum: number; forecastCum: number }[]>((acc, cur, idx) => {
                const prev = acc[idx - 1];
                const actualCum = (prev?.actualCum ?? 0) + cur.actual;
                const forecastCum = (prev?.forecastCum ?? 0) + cur.forecast;
                acc.push({ month: cur.month, actualCum, forecastCum });
                return acc;
              }, []);

              const funnel: SalesFunnel[] = [
                { name: '线索', value: Math.round((820 + rand() * 520) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#60a5fa' },
                { name: '商机', value: Math.round((430 + rand() * 230) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#3b82f6' },
                { name: '报价', value: Math.round((250 + rand() * 130) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#6366f1' },
                { name: '谈判', value: Math.round((150 + rand() * 95) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#8b5cf6' },
                { name: '成交', value: Math.round((78 + rand() * 62) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#10b981' },
                { name: '回款', value: Math.round((55 + rand() * 55) * (forecastQuarter === '全年' ? 1 : 0.35)), fill: '#34d399' },
              ];

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={cumulative} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                        <XAxis dataKey="month" tick={{ fill: '#6b7280' }} fontSize={12} />
                        <YAxis tick={{ fill: '#6b7280' }} fontSize={12} tickFormatter={(v) => `${Number(v).toFixed(0)}M`} />
                        <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}M`} />
                        <Legend />
                        <Line type="monotone" dataKey="actualCum" name="累计实际" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="forecastCum" name="累计预测" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="6 4" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <div className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">Pipeline</div>
                    <SalesFunnelChart data={funnel} />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>销售漏斗</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={funnelYear}
                  onChange={(e) => setFunnelYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">季度:</span>
                <select
                  value={funnelQuarter}
                  onChange={(e) => {
                    const next = e.target.value as any;
                    setFunnelQuarter(next);
                    if (next === '全年') return;
                    const q = Number(String(next).slice(1)) - 1;
                    const start = q * 3 + 1;
                    const allowed = new Set(['全部', String(start), String(start + 1), String(start + 2)]);
                    if (!allowed.has(funnelMonth)) setFunnelMonth('全部');
                  }}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {quarterOptions.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">月份:</span>
                <select
                  value={funnelMonth}
                  onChange={(e) => setFunnelMonth(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {(funnelQuarter === '全年'
                    ? monthOptions
                    : (() => {
                        const q = Number(funnelQuarter.slice(1)) - 1;
                        const start = q * 3 + 1;
                        return ['全部', String(start), String(start + 1), String(start + 2)];
                      })()
                  ).map((m) => (
                    <option key={m} value={m}>
                      {m === '全部' ? '全部' : `${m}月`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4">
            {(() => {
              const timeFactor = funnelMonth !== '全部' ? 0.12 : funnelQuarter !== '全年' ? 0.35 : 1;
              const rand = mulberry32(hashString(`funnel|${funnelYear}|${funnelQuarter}|${funnelMonth}`));
              const funnel: SalesFunnel[] = [
                { name: '线索', value: Math.max(10, Math.round((1200 + rand() * 600) * timeFactor * (0.9 + rand() * 0.25))), fill: '#60a5fa' },
                { name: '商机', value: Math.max(6, Math.round((650 + rand() * 280) * timeFactor * (0.9 + rand() * 0.25))), fill: '#3b82f6' },
                { name: '报价', value: Math.max(4, Math.round((360 + rand() * 160) * timeFactor * (0.9 + rand() * 0.25))), fill: '#6366f1' },
                { name: '谈判', value: Math.max(3, Math.round((220 + rand() * 120) * timeFactor * (0.9 + rand() * 0.25))), fill: '#8b5cf6' },
                { name: '成交', value: Math.max(2, Math.round((110 + rand() * 90) * timeFactor * (0.9 + rand() * 0.25))), fill: '#10b981' },
                { name: '回款', value: Math.max(1, Math.round((80 + rand() * 70) * timeFactor * (0.9 + rand() * 0.25))), fill: '#34d399' },
              ];

              return <SalesFunnelChart data={funnel} />;
            })()}
          </div>
        </div>

        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>排名对比</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">年度:</span>
                <select
                  value={rankYear}
                  onChange={(e) => setRankYear(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}年
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">部门:</span>
                <select
                  value={rankDept}
                  onChange={(e) => setRankDept(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4">
            {(() => {
              const people =
                rankDept === '全部门'
                  ? (() => {
                      const set = new Set<string>();
                      Object.entries(employeesMap).forEach(([dept, list]) => {
                        if (dept === '全部门') return;
                        list.forEach((name) => {
                          if (name !== '全部门') set.add(name);
                        });
                      });
                      return Array.from(set);
                    })()
                  : (employeesMap[rankDept] ?? employeesMap['全部门']).filter((n) => n !== '全部门');

              const rand = mulberry32(hashString(`rank|${rankYear}|${rankDept}`));
              const deptFactor = rankDept === '全部门' ? 1 : 0.88 + (hashString(rankDept) % 23) / 100;

              const baseData = people.map((name) => {
                const completion = 0.55 + rand() * 0.65;
                const growth = -0.08 + rand() * 0.22;
                const salesAmount = (220 + rand() * 980) * (0.85 + completion * 0.35) * deptFactor;
                const orderTotal = Math.max(6, Math.round((40 + rand() * 260) * (0.85 + completion * 0.25) * deptFactor * (0.9 + rand() * 0.2)));
                const newRatio = Math.min(0.85, Math.max(0.15, 0.35 + growth * 0.6 + (rand() - 0.5) * 0.25));
                const newOrders = Math.min(orderTotal, Math.max(0, Math.round(orderTotal * newRatio)));
                const oldOrders = Math.max(0, orderTotal - newOrders);
                return {
                  name,
                  completion: Number((completion * 100).toFixed(1)),
                  growth: Number((growth * 100).toFixed(1)),
                  salesAmount: Number(salesAmount.toFixed(1)),
                  orderTotal,
                  newOrders,
                  oldOrders,
                };
              });

              const completionData = [...baseData].sort((a, b) => b.completion - a.completion);
              const growthData = [...baseData].sort((a, b) => b.growth - a.growth);
              const salesData = [...baseData].sort((a, b) => b.salesAmount - a.salesAmount);
              const orderData = [...baseData].sort((a, b) => b.orderTotal - a.orderTotal);

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="h-[260px] rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                      <div className="text-xs font-bold text-gray-500 mb-2">完成率</div>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={completionData} layout="vertical" margin={{ top: 0, right: 16, left: 40, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} horizontal={false} />
                          <XAxis type="number" tick={{ fill: '#6b7280' }} fontSize={12} unit="%" domain={[0, 140]} />
                          <YAxis type="category" dataKey="name" tick={{ fill: '#6b7280' }} fontSize={12} width={70} />
                          <Tooltip formatter={(v: any) => `${v}%`} />
                          <Bar dataKey="completion" name="完成率" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={14} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="h-[260px] rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                      <div className="text-xs font-bold text-gray-500 mb-2">增长率</div>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={growthData} layout="vertical" margin={{ top: 0, right: 16, left: 40, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} horizontal={false} />
                          <XAxis type="number" tick={{ fill: '#6b7280' }} fontSize={12} unit="%" domain={[-20, 20]} />
                          <YAxis type="category" dataKey="name" tick={{ fill: '#6b7280' }} fontSize={12} width={70} />
                          <Tooltip formatter={(v: any) => `${v}%`} />
                          <ReferenceLine x={0} stroke="rgba(148,163,184,0.6)" />
                          <Bar dataKey="growth" name="增长率" fill="#10b981" radius={[0, 6, 6, 0]} barSize={14} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="h-[220px] rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                      <div className="text-xs font-bold text-gray-500 mb-2">订单量（新/老订单）</div>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={orderData} layout="vertical" margin={{ top: 0, right: 16, left: 40, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} horizontal={false} />
                          <XAxis type="number" tick={{ fill: '#6b7280' }} fontSize={12} unit="单" domain={[0, 'auto']} />
                          <YAxis type="category" dataKey="name" tick={{ fill: '#6b7280' }} fontSize={12} width={70} />
                          <Tooltip
                            formatter={(v: any, n: any, p: any) => {
                              const total = Number(p?.payload?.orderTotal ?? 0);
                              const val = Number(v ?? 0);
                              const pct = total > 0 ? (val / total) * 100 : 0;
                              return [`${val}单（${pct.toFixed(1)}%）`, n];
                            }}
                          />
                          <Bar dataKey="oldOrders" name="老订单" stackId="a" fill="#94a3b8" barSize={14} />
                          <Bar dataKey="newOrders" name="新订单" stackId="a" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={14} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="h-[220px] rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                      <div className="text-xs font-bold text-gray-500 mb-2">销售额</div>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salesData} layout="vertical" margin={{ top: 0, right: 16, left: 40, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} horizontal={false} />
                          <XAxis type="number" tick={{ fill: '#6b7280' }} fontSize={12} tickFormatter={(v) => `${v}W`} />
                          <YAxis type="category" dataKey="name" tick={{ fill: '#6b7280' }} fontSize={12} width={70} />
                          <Tooltip formatter={(v: any) => `${Number(v).toFixed(1)}W`} />
                          <Bar dataKey="salesAmount" name="销售额" fill="#f59e0b" radius={[0, 6, 6, 0]} barSize={14} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      <div className={CARD_STYLE}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-2">
            <div className={TITLE_STYLE}>能力矩阵</div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-gray-500">年度:</span>
              <select
                value={matrixYear}
                onChange={(e) => setMatrixYear(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}年
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">季度:</span>
              <select
                value={matrixQuarter}
                onChange={(e) => {
                  const next = e.target.value as any;
                  setMatrixQuarter(next);
                  if (next === '全年') return;
                  const q = Number(String(next).slice(1)) - 1;
                  const start = q * 3 + 1;
                  const allowed = new Set(['全部', String(start), String(start + 1), String(start + 2)]);
                  if (!allowed.has(matrixMonth)) setMatrixMonth('全部');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {quarterOptions.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">月份:</span>
              <select
                value={matrixMonth}
                onChange={(e) => setMatrixMonth(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(matrixQuarter === '全年'
                  ? monthOptions
                  : (() => {
                      const q = Number(matrixQuarter.slice(1)) - 1;
                      const start = q * 3 + 1;
                      return ['全部', String(start), String(start + 1), String(start + 2)];
                    })()
                ).map((m) => (
                  <option key={m} value={m}>
                    {m === '全部' ? '全部' : `${m}月`}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">部门:</span>
              <select
                value={matrixDept}
                onChange={(e) => {
                  const next = e.target.value;
                  setMatrixDept(next);
                  const list = employeesMap[next] ?? employeesMap['全部门'];
                  if (!list.includes(matrixEmp)) setMatrixEmp('全部门');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">员工:</span>
              <select
                value={matrixEmp}
                onChange={(e) => setMatrixEmp(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(employeesMap[matrixDept] ?? employeesMap['全部门']).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {(() => {
            const timeFactor = matrixMonth !== '全部' ? 0.12 : matrixQuarter !== '全年' ? 0.35 : 1;
            const deptFactor = matrixDept === '全部门' ? 1 : 0.9 + (hashString(matrixDept) % 21) / 100;
            const seedKey = `matrix|${matrixYear}|${matrixQuarter}|${matrixMonth}|${matrixDept}|${matrixEmp}`;
            const rand = mulberry32(hashString(seedKey));

            const people =
              matrixDept === '全部门'
                ? (() => {
                    const set = new Set<string>();
                    Object.entries(employeesMap).forEach(([dept, list]) => {
                      if (dept === '全部门') return;
                      list.forEach((name) => {
                        if (name !== '全部门') set.add(name);
                      });
                    });
                    return Array.from(set);
                  })()
                : (employeesMap[matrixDept] ?? employeesMap['全部门']).filter((n) => n !== '全部门');

            const filteredPeople = matrixEmp === '全部门' ? people : people.filter((n) => n === matrixEmp);

            const data = filteredPeople.map((name) => {
              const customers = Math.max(2, Math.round((10 + rand() * 40) * timeFactor * (0.85 + rand() * 0.3) * deptFactor));
              const perCapita = (40 + rand() * 140) * timeFactor * (0.9 + rand() * 0.25) * deptFactor;
              const orderValue = (20 + rand() * 120) * (0.9 + rand() * 0.35) * deptFactor;
              return { name, customers, perCapita, orderValue };
            });

            const MatrixTooltip: React.FC<any> = ({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0]?.payload as { name: string; customers: number; orderValue: number } | undefined;
              if (!row) return null;
              return (
                <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
                  <div className="text-sm font-black text-gray-800 dark:text-gray-200">{row.name}</div>
                  <div className="mt-1 text-xs font-bold text-gray-600 dark:text-gray-300">{`客户数量: ${row.customers}`}</div>
                  <div className="mt-1 text-xs font-bold text-gray-600 dark:text-gray-300">{`均客单价: ${row.orderValue.toFixed(1)}W`}</div>
                </div>
              );
            };

            return (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[360px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 8, right: 20, bottom: 12, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                      <XAxis type="number" dataKey="customers" name="客户数" tick={{ fill: '#6b7280' }} fontSize={12} />
                      <YAxis type="number" dataKey="perCapita" name="人均单产" tick={{ fill: '#6b7280' }} fontSize={12} tickFormatter={(v) => `${Number(v).toFixed(0)}w`} />
                      <ZAxis type="number" dataKey="orderValue" range={[60, 240]} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<MatrixTooltip />} />
                      <ReferenceLine x={25} stroke="rgba(148,163,184,0.6)" />
                      <ReferenceLine y={100} stroke="rgba(148,163,184,0.6)" />
                      <Scatter name="客户经理" data={data} fill="#3b82f6" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <div className="text-xs font-bold text-gray-500">人均单产均值</div>
                    <div className="text-2xl font-black text-gray-800 dark:text-white">
                      {(() => {
                        const avg = data.reduce((a, b) => a + b.perCapita, 0) / Math.max(1, data.length);
                        return `${avg.toFixed(1)}w`;
                      })()}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <div className="text-xs font-bold text-gray-500">人均客户数均值</div>
                    <div className="text-2xl font-black text-gray-800 dark:text-white">
                      {(() => {
                        const avg = data.reduce((a, b) => a + b.customers, 0) / Math.max(1, data.length);
                        return avg.toFixed(1);
                      })()}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <div className="text-xs font-bold text-gray-500">客单价分布</div>
                    <div className="mt-3 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                      <div className="grid grid-cols-2 bg-gray-50 dark:bg-gray-700/30 px-3 py-2">
                        <div className="text-[11px] font-black text-gray-600 dark:text-gray-300">价格</div>
                        <div className="text-[11px] font-black text-gray-600 dark:text-gray-300 text-right">客户数量</div>
                      </div>
                      <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {Array.from({ length: 6 })
                          .map((_, i) => {
                            const price = Math.round((12 + rand() * 120 + i * 3) * 10) / 10;
                            const customersCount = Math.max(1, Math.round((6 + rand() * 40 - i * 2) * timeFactor * (0.8 + rand() * 0.4)));
                            return { price, customersCount };
                          })
                          .sort((a, b) => a.price - b.price)
                          .map((row) => (
                            <div key={row.price} className="grid grid-cols-2 px-3 py-2">
                              <div className="text-xs font-bold text-gray-800 dark:text-gray-200">{row.price.toFixed(1)}W</div>
                              <div className="text-xs font-black text-gray-800 dark:text-gray-200 text-right">{row.customersCount}</div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DashboardCard
          title="行为数据"
          right={
            <div className="flex items-center gap-2">
              <select
                value={behaviorDept}
                onChange={(e) => {
                  const next = e.target.value;
                  setBehaviorDept(next);
                  const list = employeesMap[next] ?? employeesMap['全部门'];
                  if (!list.includes(behaviorEmp)) setBehaviorEmp('全部门');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={behaviorEmp}
                onChange={(e) => setBehaviorEmp(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(employeesMap[behaviorDept] ?? employeesMap['全部门']).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          }
        >
          {(_, seedKey) => {
            const rand = mulberry32(hashString(`${seedKey}|behavior|${behaviorDept}|${behaviorEmp}`));
            const deptFactor = behaviorDept === '全部门' ? 1 : 0.9 + (hashString(behaviorDept) % 21) / 100;
            const empFactor = behaviorEmp === '全部门' ? 1 : 0.9 + (hashString(behaviorEmp) % 17) / 100;
            const factor = deptFactor * empFactor;
            const metrics = [
              { name: '拜访量', value: Math.round((220 + rand() * 240) * factor), color: 'text-blue-600 dark:text-blue-400' },
              { name: '线索量', value: Math.round((140 + rand() * 180) * factor), color: 'text-emerald-600 dark:text-emerald-400' },
              { name: '商机量', value: Math.round((90 + rand() * 140) * factor), color: 'text-violet-600 dark:text-violet-400' },
              { name: '新客户注册量', value: Math.round((24 + rand() * 48) * factor), color: 'text-amber-600 dark:text-amber-400' },
            ];
            return (
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((m) => (
                  <div key={m.name} className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                    <div className="text-xs font-bold text-gray-500">{m.name}</div>
                    <div className={`text-3xl font-black ${m.color}`}>{m.value}</div>
                  </div>
                ))}
              </div>
            );
          }}
        </DashboardCard>

        <DashboardCard title="异常预警">
          {(_, seedKey) => {
            const rand = mulberry32(hashString(`${seedKey}|alerts`));
            const alerts = [
              { level: '高', text: `连续${3 + Math.round(rand() * 5)}天无跟进：重点客户`, color: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300' },
              { level: '中', text: `连续${2 + Math.round(rand() * 4)}天没有新订单：事业部A`, color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300' },
              { level: '中', text: `逾期未提货：${2 + Math.round(rand() * 8)}笔`, color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300' },
              { level: '高', text: `逾期未付款：${3 + Math.round(rand() * 6)}笔`, color: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300' },
              { level: '低', text: `报价超时未回复：${5 + Math.round(rand() * 12)}条`, color: 'bg-slate-50 text-slate-700 dark:bg-slate-900/20 dark:text-slate-300' },
            ];
            return (
              <div className="space-y-2">
                {alerts.map((a, idx) => (
                  <div key={`${a.level}-${idx}`} className={`rounded-xl border border-gray-100 dark:border-gray-700 p-3 flex items-center justify-between ${a.color}`}>
                    <div className="text-xs font-black">{a.level}</div>
                    <div className="text-xs font-bold flex-1 ml-3">{a.text}</div>
                  </div>
                ))}
              </div>
            );
          }}
        </DashboardCard>
      </div>

      <div className={CARD_STYLE}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-2">
            <div className={TITLE_STYLE}>TOP 20%客户贡献度</div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-gray-500">年度:</span>
              <select
                value={top20Year}
                onChange={(e) => setTop20Year(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}年
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">季度:</span>
              <select
                value={top20Quarter}
                onChange={(e) => {
                  const next = e.target.value as any;
                  setTop20Quarter(next);
                  if (next === '全年') return;
                  const q = Number(String(next).slice(1)) - 1;
                  const start = q * 3 + 1;
                  const allowed = new Set(['全部', String(start), String(start + 1), String(start + 2)]);
                  if (!allowed.has(top20Month)) setTop20Month('全部');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {quarterOptions.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">月份:</span>
              <select
                value={top20Month}
                onChange={(e) => setTop20Month(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(top20Quarter === '全年'
                  ? monthOptions
                  : (() => {
                      const q = Number(top20Quarter.slice(1)) - 1;
                      const start = q * 3 + 1;
                      return ['全部', String(start), String(start + 1), String(start + 2)];
                    })()
                ).map((m) => (
                  <option key={m} value={m}>
                    {m === '全部' ? '全部' : `${m}月`}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">排序:</span>
              <select
                value={top20Sort}
                onChange={(e) => setTop20Sort(e.target.value as any)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                <option value="sales">销售额</option>
                <option value="contribution">销售占比</option>
                <option value="change">变化率</option>
                <option value="order">订单量</option>
                <option value="orderChange">订单环比</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4">
          {(() => {
            const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
            const seedKey = `top20|${top20Year}|${top20Quarter}|${top20Month}`;
            const rand = mulberry32(hashString(seedKey));

            const periodFactor = top20Month !== '全部' ? 0.7 : top20Quarter !== '全年' ? 0.85 : 1;
            const totalCustomers = 100;
            const topCount = 20;
            const customers = Array.from({ length: totalCustomers }, (_, i) => `客户${String.fromCharCode(65 + (i % 26))}${String(i + 1).padStart(2, '0')}`);

            const rows = customers.map((name) => {
              const baseSales = (80 + rand() * 920) * (0.85 + rand() * 0.3) * periodFactor;
              const sales = Math.max(1, Math.round(baseSales * 10) / 10);
              const salesChangePct = clamp((-0.16 + rand() * 0.44) * (0.95 + periodFactor * 0.1), -0.3, 0.3);
              const orderRand = mulberry32(hashString(`${seedKey}|orders|${name}`));
              const orderTotal = Math.max(2, Math.round((8 + orderRand() * 160) * (0.75 + (sales / 1000) * 0.9) * (0.85 + periodFactor * 0.25)));
              const newRatio = clamp(0.32 + salesChangePct * 0.55 + (orderRand() - 0.5) * 0.2, 0.12, 0.85);
              const newOrders = Math.min(orderTotal, Math.max(0, Math.round(orderTotal * newRatio)));
              const oldOrders = Math.max(0, orderTotal - newOrders);
              const orderChangePct = clamp((-0.18 + orderRand() * 0.42) * (0.92 + salesChangePct * 0.5), -0.3, 0.3);
              return { name, sales, salesChangePct, orderTotal, newOrders, oldOrders, orderChangePct };
            });

            const totalSales = rows.reduce((a, b) => a + b.sales, 0) || 1;
            const ranked = [...rows].sort((a, b) => b.sales - a.sales);
            const top = ranked
              .slice(0, topCount)
              .map((r, idx) => ({ ...r, rank: idx + 1, contribution: r.sales / totalSales, changeAmount: r.sales * r.salesChangePct }));

            const topSales = top.reduce((a, b) => a + b.sales, 0);
            const topContribution = clamp(topSales / totalSales, 0, 1);
            const topSalesChangePct = clamp(
              top.reduce((a, b) => a + b.salesChangePct * b.sales, 0) / Math.max(1, topSales),
              -0.3,
              0.3
            );
            const changeScore = clamp((topSalesChangePct - -0.3) / 0.6, 0, 1);
            const topSorted = [...top].sort((a, b) => {
              if (top20Sort === 'change') return b.salesChangePct - a.salesChangePct;
              if (top20Sort === 'contribution') return b.contribution - a.contribution;
              if (top20Sort === 'order') return (b.orderTotal ?? 0) - (a.orderTotal ?? 0);
              if (top20Sort === 'orderChange') return (b.orderChangePct ?? 0) - (a.orderChangePct ?? 0);
              return b.sales - a.sales;
            });
            const sortLabel =
              top20Sort === 'change'
                ? '变化率'
                : top20Sort === 'contribution'
                ? '销售占比'
                : top20Sort === 'order'
                ? '订单量'
                : top20Sort === 'orderChange'
                ? '订单环比'
                : '销售额';
            const maxSales = top.reduce((m, r) => Math.max(m, r.sales), 1);
            const maxShare = top.reduce((m, r) => Math.max(m, r.contribution * 100), 1);
            const pctMax = Math.max(10, Math.min(100, Math.ceil((maxShare * 1.2) / 5) * 5));
            const rightMax = Math.max(pctMax, 30);
            const maxOrderChange = top.reduce((m, r) => Math.max(m, ((r.orderChangePct ?? 0) * 100)), 1);
            const orderRightMax = Math.max(30, Math.ceil((maxOrderChange * 1.2) / 5) * 5);
            const chartHeight = Math.max(520, topSorted.length * 34);
            const chartData = topSorted.map((c) => ({
              name: c.name,
              rank: c.rank,
              sales: Number(c.sales.toFixed(1)),
              sharePct: Number((c.contribution * 100).toFixed(1)),
              changeRate: Number((c.salesChangePct * 100).toFixed(1)),
              changeAmount: Number(c.changeAmount.toFixed(1)),
              orderTotal: c.orderTotal,
              newOrders: c.newOrders,
              oldOrders: c.oldOrders,
              orderChangeRate: Number(((c.orderChangePct ?? 0) * 100).toFixed(1)),
            }));

            const Top20Tooltip: React.FC<any> = ({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0]?.payload as
                | { name: string; rank: number; sales: number; sharePct: number; changeRate?: number }
                | undefined;
              if (!row) return null;
              return (
                <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-xs">
                  <div className="font-bold text-gray-800 dark:text-gray-200 mb-1">{row.name}</div>
                  <div className="text-gray-600 dark:text-gray-300">{`排名: #${row.rank}`}</div>
                  <div className="text-gray-600 dark:text-gray-300">{`销售额: ${row.sales.toFixed(1)}W`}</div>
                  <div className="text-gray-600 dark:text-gray-300">{`销售占比: ${row.sharePct.toFixed(1)}%`}</div>
                  {'changeRate' in row && typeof row.changeRate === 'number' ? (
                    <div className="text-gray-600 dark:text-gray-300">{`环比: ${row.changeRate >= 0 ? '+' : ''}${row.changeRate.toFixed(1)}%`}</div>
                  ) : null}
                </div>
              );
            };

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center justify-center">
                    <RingGaugeText value={topContribution} label="贡献度" valueText={formatPercent(topContribution)} color="#3b82f6" />
                  </div>
                  <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center justify-center">
                    <RingGaugeText
                      value={changeScore}
                      label="销售额变动"
                      valueText={`${topSalesChangePct >= 0 ? '+' : ''}${(topSalesChangePct * 100).toFixed(1)}%`}
                      color={topSalesChangePct >= 0 ? '#10b981' : '#ef4444'}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                  <div className="text-xs font-bold text-gray-500 mb-2">{`TOP${topCount}客户（按${sortLabel}排序）`}</div>
                  <div className="overflow-x-auto">
                    <div style={{ width: `${Math.max(880, chartData.length * 72)}px`, height: '480px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 8, right: 16, bottom: 16, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: '#6b7280' }}
                            fontSize={11}
                            interval={0}
                            angle={-30}
                            textAnchor="end"
                            height={64}
                          />
                          <YAxis
                            yAxisId="left"
                            domain={[0, Math.ceil(maxSales * 1.1)]}
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            tickFormatter={(v) => `${v}W`}
                            axisLine={{ stroke: 'rgba(148, 163, 184, 0.35)' }}
                            tickLine={false}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            domain={[-30, rightMax]}
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            tickFormatter={(v) => `${v}%`}
                            axisLine={{ stroke: 'rgba(148, 163, 184, 0.35)' }}
                            tickLine={false}
                          />
                          <Tooltip content={<Top20Tooltip />} />
                          <Legend verticalAlign="top" height={24} />
                          <Bar
                            yAxisId="left"
                            dataKey="sales"
                            name="销售额(W)"
                            fill="#f59e0b"
                            barSize={20}
                            radius={[4, 4, 0, 0]}
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="sharePct"
                            name="销售占比(%)"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                            activeDot={{ r: 5 }}
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="changeRate"
                            name="环比(%)"
                            stroke="#10b981"
                            strokeDasharray="4 3"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                            activeDot={{ r: 5 }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-3">
                  <div className="text-xs font-bold text-gray-500 mb-2">{`TOP${topCount}客户订单量（新/老订单）`}</div>
                  <div className="overflow-x-auto">
                    <div style={{ width: `${Math.max(880, chartData.length * 72)}px`, height: '420px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 8, right: 16, bottom: 16, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: '#6b7280' }}
                            fontSize={11}
                            interval={0}
                            angle={-30}
                            textAnchor="end"
                            height={64}
                          />
                          <YAxis
                            yAxisId="left"
                            domain={[0, 'auto']}
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            tickFormatter={(v) => `${v}单`}
                            axisLine={{ stroke: 'rgba(148, 163, 184, 0.35)' }}
                            tickLine={false}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            domain={[-30, orderRightMax]}
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            tickFormatter={(v) => `${v}%`}
                            axisLine={{ stroke: 'rgba(148, 163, 184, 0.35)' }}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(v: any, n: any, p: any) => {
                              const total = Number(p?.payload?.orderTotal ?? 0);
                              const val = Number(v ?? 0);
                              const pct = total > 0 ? (val / total) * 100 : 0;
                              return [`${val}单（${pct.toFixed(1)}%）`, n];
                            }}
                          />
                          <Legend verticalAlign="top" height={24} />
                          <Bar yAxisId="left" dataKey="oldOrders" name="老订单" stackId="a" fill="#94a3b8" barSize={22} radius={[4, 4, 0, 0]} />
                          <Bar yAxisId="left" dataKey="newOrders" name="新订单" stackId="a" fill="#6366f1" barSize={22} radius={[4, 4, 0, 0]} />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="orderChangeRate"
                            name="订单环比(%)"
                            stroke="#ef4444"
                            strokeDasharray="4 3"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                            activeDot={{ r: 5 }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <div className={CARD_STYLE}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-2">
            <div className={TITLE_STYLE}>产品线分析（三级分类占比）</div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-gray-500">客户:</span>
              <select
                value={plCustomerType}
                onChange={(e) => setPlCustomerType(e.target.value as any)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(['全部', '新客户', '老客户'] as const).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">部门:</span>
              <select
                value={plDept}
                onChange={(e) => {
                  const next = e.target.value;
                  setPlDept(next);
                  const list = employeesMap[next] ?? employeesMap['全部门'];
                  if (!list.includes(plEmp)) setPlEmp('全部门');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">员工:</span>
              <select
                value={plEmp}
                onChange={(e) => setPlEmp(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(employeesMap[plDept] ?? employeesMap['全部门']).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="mt-4">
          {(() => {
            const seedKey = `product-line|lvl3|${plCustomerType}|${plDept}|${plEmp}`;
            const rand = mulberry32(hashString(seedKey));
            const cats = ['线缆组件', '连接器', '紧固件', '机柜配件', '把手铰链', '拖链配件', '减振件', '导轨滑块'];
            const base = cats.map(() => 0.5 + rand());
            const deptFactor = plDept === '全部门' ? 1 : 0.85 + (hashString(plDept) % 25) / 100;
            const empFactor = plEmp === '全部门' ? 1 : 0.85 + (hashString(plEmp) % 20) / 100;
            const typeMul = cats.map((c) => {
              if (plCustomerType === '新客户') {
                if (['连接器', '线缆组件', '拖链配件'].includes(c)) return 1.15;
                if (['机柜配件', '紧固件'].includes(c)) return 0.9;
                return 1.0;
              }
              if (plCustomerType === '老客户') {
                if (['机柜配件', '紧固件', '把手铰链', '导轨滑块'].includes(c)) return 1.12;
                return 0.95;
              }
              return 1.0;
            });
            const mix = (w: number, i: number, k: number) => w * typeMul[i] * deptFactor * empFactor * (0.9 + rand() * k);
            const salesW = base.map((w, i) => mix(w, i, 0.25));
            const qtyW = base.map((w, i) => mix(w, i, 0.3) * (0.8 + rand() * 0.5));
            const custW = base.map((w, i) => mix(w, i, 0.2));
            const norm = (arr: number[]) => {
              const s = arr.reduce((a, b) => a + b, 0) || 1;
              return arr.map((v, i) => ({ name: cats[i], value: v / s }));
            };
            const salesData = norm(salesW);
            const qtyData = norm(qtyW);
            const custData = norm(custW);
            const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#0ea5e9', '#14b8a6', '#a855f7'];
            const PieBlock: React.FC<{ title: string; data: { name: string; value: number }[] }> = ({ title, data }) => (
              <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                <div className="text-xs font-bold text-gray-500 mb-3">{title}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip formatter={(v: any) => `${(v * 100).toFixed(1)}%`} />
                        <Pie
                          data={data}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={45}
                          outerRadius={70}
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={1}
                        >
                          {data.map((_, i) => (
                            <Cell key={i} fill={colors[i % colors.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {data.map((d, i) => (
                      <div key={d.name} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: colors[i % colors.length] }} />
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">{d.name}</span>
                        </div>
                        <div className="text-xs font-black text-gray-800 dark:text-gray-100">{`${(d.value * 100).toFixed(1)}%`}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
            return (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <PieBlock title="销售额占比" data={salesData} />
                <PieBlock title="数量占比" data={qtyData} />
                <PieBlock title="客户占比" data={custData} />
              </div>
            );
          })()}
        </div>
      </div>

      <div className={CARD_STYLE}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-2">
            <div className={TITLE_STYLE}>行业分析（占比）</div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-gray-500">客户:</span>
              <select
                value={indCustomerType}
                onChange={(e) => setIndCustomerType(e.target.value as any)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(['全部', '新客户', '老客户'] as const).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">部门:</span>
              <select
                value={indDept}
                onChange={(e) => {
                  const next = e.target.value;
                  setIndDept(next);
                  const list = employeesMap[next] ?? employeesMap['全部门'];
                  if (!list.includes(indEmp)) setIndEmp('全部门');
                }}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-gray-500">员工:</span>
              <select
                value={indEmp}
                onChange={(e) => setIndEmp(e.target.value)}
                className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
              >
                {(employeesMap[indDept] ?? employeesMap['全部门']).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="mt-4">
          {(() => {
            const seedKey = `industry-line|lvl3|${indCustomerType}|${indDept}|${indEmp}`;
            const rand = mulberry32(hashString(seedKey));
            const cats = ['医疗', '半导体', '新能源', '工业', '汽车', '航空航天', '通信', '消费电子'];
            const base = cats.map(() => 0.5 + rand());
            const deptFactor = indDept === '全部门' ? 1 : 0.85 + (hashString(indDept) % 25) / 100;
            const empFactor = indEmp === '全部门' ? 1 : 0.85 + (hashString(indEmp) % 20) / 100;
            const typeMul = cats.map((c) => {
              if (indCustomerType === '新客户') {
                if (['新能源', '半导体', '消费电子'].includes(c)) return 1.12;
                if (['工业', '汽车'].includes(c)) return 0.92;
                return 1.0;
              }
              if (indCustomerType === '老客户') {
                if (['工业', '汽车', '通信'].includes(c)) return 1.1;
                return 0.95;
              }
              return 1.0;
            });
            const mix = (w: number, i: number, k: number) => w * typeMul[i] * deptFactor * empFactor * (0.9 + rand() * k);
            const salesW = base.map((w, i) => mix(w, i, 0.25));
            const qtyW = base.map((w, i) => mix(w, i, 0.3) * (0.8 + rand() * 0.5));
            const custW = base.map((w, i) => mix(w, i, 0.2));
            const norm = (arr: number[]) => {
              const s = arr.reduce((a, b) => a + b, 0) || 1;
              return arr.map((v, i) => ({ name: cats[i], value: v / s }));
            };
            const salesData = norm(salesW);
            const qtyData = norm(qtyW);
            const custData = norm(custW);
            const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#0ea5e9', '#14b8a6', '#a855f7'];
            const PieBlock: React.FC<{ title: string; data: { name: string; value: number }[] }> = ({ title, data }) => (
              <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                <div className="text-xs font-bold text-gray-500 mb-3">{title}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip formatter={(v: any) => `${(v * 100).toFixed(1)}%`} />
                        <Pie
                          data={data}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={45}
                          outerRadius={70}
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={1}
                        >
                          {data.map((_, i) => (
                            <Cell key={i} fill={colors[i % colors.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {data.map((d, i) => (
                      <div key={d.name} className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: colors[i % colors.length] }} />
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">{d.name}</span>
                        </div>
                        <div className="text-xs font-black text-gray-800 dark:text-gray-100">{`${(d.value * 100).toFixed(1)}%`}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
            return (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <PieBlock title="销售额占比" data={salesData} />
                <PieBlock title="数量占比" data={qtyData} />
                <PieBlock title="客户占比" data={custData} />
              </div>
            );
          })()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={CARD_STYLE}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <div className={TITLE_STYLE}>客户洞察</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-500">客户:</span>
                <select
                  value={insightCustomerType}
                  onChange={(e) => setInsightCustomerType(e.target.value as any)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {(['全部', '新客户', '老客户'] as const).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">部门:</span>
                <select
                  value={insightDept}
                  onChange={(e) => {
                    const next = e.target.value;
                    setInsightDept(next);
                    const list = employeesMap[next] ?? employeesMap['全部门'];
                    if (!list.includes(insightEmp)) setInsightEmp('全部门');
                  }}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-bold text-gray-500">员工:</span>
                <select
                  value={insightEmp}
                  onChange={(e) => setInsightEmp(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 text-[11px] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
                >
                  {(employeesMap[insightDept] ?? employeesMap['全部门']).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4">
            {(() => {
              const seedKey = `insight|${insightCustomerType}|${insightDept}|${insightEmp}`;
              const randPie = mulberry32(hashString(seedKey));
              const randMetrics = mulberry32(hashString(`${seedKey}|metrics`));
              const deptFactor = insightDept === '全部门' ? 1 : 0.8 + (hashString(insightDept) % 25) / 100;
              const empFactor = insightEmp === '全部门' ? 1 : 0.85 + (hashString(insightEmp) % 31) / 100;
              const factor = deptFactor * empFactor;
              const applyFactor = (v: number) => Math.max(1, Math.round(v * factor));

              const scale = (v: number, factor: number) => Math.max(1, Math.round(v * factor));
              const typeFactors =
                insightCustomerType === '新客户'
                  ? {
                      value: { '<10W': 1.25, '10W-50W': 1.15, '50W-100W': 0.9, '>100W': 0.7 },
                      industry: { 医疗: 0.9, 半导体: 0.95, 新能源: 1.15, 工业: 1.1 },
                      region: { 广东: 1.1, 江苏: 1.05, 浙江: 1.05, 上海: 1.0, 北京: 0.95, 四川: 1.0 },
                    }
                  : insightCustomerType === '老客户'
                    ? {
                        value: { '<10W': 0.8, '10W-50W': 0.95, '50W-100W': 1.1, '>100W': 1.35 },
                        industry: { 医疗: 1.1, 半导体: 1.05, 新能源: 0.95, 工业: 0.95 },
                        region: { 广东: 1.0, 江苏: 1.1, 浙江: 1.1, 上海: 1.05, 北京: 1.05, 四川: 0.95 },
                      }
                    : {
                        value: { '<10W': 1, '10W-50W': 1, '50W-100W': 1, '>100W': 1 },
                        industry: { 医疗: 1, 半导体: 1, 新能源: 1, 工业: 1 },
                        region: { 广东: 1, 江苏: 1, 浙江: 1, 上海: 1, 北京: 1, 四川: 1 },
                      };

              const valuePie = [
                { name: '<10W', value: scale(Math.round(18 + randPie() * 14), typeFactors.value['<10W']), color: '#93c5fd' },
                { name: '10W-50W', value: scale(Math.round(28 + randPie() * 18), typeFactors.value['10W-50W']), color: '#60a5fa' },
                { name: '50W-100W', value: scale(Math.round(22 + randPie() * 16), typeFactors.value['50W-100W']), color: '#3b82f6' },
                { name: '>100W', value: scale(Math.round(16 + randPie() * 14), typeFactors.value['>100W']), color: '#1d4ed8' },
              ].map((p) => ({ ...p, value: applyFactor(p.value) }));
              const industryPie = [
                { name: '医疗', value: scale(Math.round(20 + randPie() * 30), typeFactors.industry['医疗']), color: '#10b981' },
                { name: '半导体', value: scale(Math.round(15 + randPie() * 25), typeFactors.industry['半导体']), color: '#34d399' },
                { name: '新能源', value: scale(Math.round(10 + randPie() * 20), typeFactors.industry['新能源']), color: '#f59e0b' },
                { name: '工业', value: scale(Math.round(10 + randPie() * 20), typeFactors.industry['工业']), color: '#8b5cf6' },
              ].map((p) => ({ ...p, value: applyFactor(p.value) }));
              const regionPie = [
                { name: '广东', value: scale(Math.round(22 + randPie() * 22), typeFactors.region['广东']), color: '#6366f1' },
                { name: '江苏', value: scale(Math.round(20 + randPie() * 20), typeFactors.region['江苏']), color: '#22c55e' },
                { name: '浙江', value: scale(Math.round(18 + randPie() * 18), typeFactors.region['浙江']), color: '#f97316' },
                { name: '上海', value: scale(Math.round(14 + randPie() * 16), typeFactors.region['上海']), color: '#06b6d4' },
                { name: '北京', value: scale(Math.round(12 + randPie() * 14), typeFactors.region['北京']), color: '#a78bfa' },
                { name: '四川', value: scale(Math.round(10 + randPie() * 12), typeFactors.region['四川']), color: '#f59e0b' },
              ].map((p) => ({ ...p, value: applyFactor(p.value) }));

              const totalValue = valuePie.reduce((a, b) => a + b.value, 0);
              const totalIndustry = industryPie.reduce((a, b) => a + b.value, 0);
              const totalRegion = regionPie.reduce((a, b) => a + b.value, 0);

              const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
              const activityFactor = 0.92 + deptFactor * 0.05 + empFactor * 0.05;
              const satisfactionFactor = 0.96 + deptFactor * 0.02 + empFactor * 0.02;
              const activity = clamp(
                (62 + randMetrics() * 28) * activityFactor + (insightCustomerType === '新客户' ? 6 : insightCustomerType === '老客户' ? -2 : 0),
                35,
                99
              );
              const satisfaction = clamp(
                (78 + randMetrics() * 18) * satisfactionFactor + (insightCustomerType === '新客户' ? -2 : insightCustomerType === '老客户' ? 3 : 0),
                50,
                99
              );
              const complaints = (() => {
                const base =
                  insightCustomerType === '新客户' ? 2 + randMetrics() * 10 : insightCustomerType === '老客户' ? 1 + randMetrics() * 8 : 1 + randMetrics() * 9;
                return Math.max(0, Math.round(base * factor));
              })();

              return (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                      <div className="text-xs font-bold text-gray-500">客户活跃度</div>
                      <div className="text-3xl font-black text-blue-600 dark:text-blue-400">{`${activity.toFixed(0)}%`}</div>
                    </div>
                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                      <div className="text-xs font-bold text-gray-500">满意度</div>
                      <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{`${satisfaction.toFixed(1)}%`}</div>
                    </div>
                    <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4">
                      <div className="text-xs font-bold text-gray-500">客户投诉次数</div>
                      <div className="text-3xl font-black text-amber-600 dark:text-amber-400">{`${complaints}`}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <div className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">客户价值</div>
                      <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={valuePie} dataKey="value" innerRadius={60} outerRadius={90} paddingAngle={2}>
                              {valuePie.map((p) => (
                                <Cell key={p.name} fill={p.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v: any) => `${v}（${((Number(v) / totalValue) * 100).toFixed(1)}%）`} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">行业</div>
                      <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={industryPie} dataKey="value" innerRadius={60} outerRadius={90} paddingAngle={2}>
                              {industryPie.map((p) => (
                                <Cell key={p.name} fill={p.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v: any) => `${v}（${((Number(v) / totalIndustry) * 100).toFixed(1)}%）`} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">省份分布</div>
                      <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={regionPie} dataKey="value" innerRadius={60} outerRadius={90} paddingAngle={2}>
                              {regionPie.map((p) => (
                                <Cell key={p.name} fill={p.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v: any) => `${v}（${((Number(v) / totalRegion) * 100).toFixed(1)}%）`} />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SalesDashboard;
