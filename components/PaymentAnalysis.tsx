
import React, { useMemo, useState } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from 'recharts';

interface PaymentData {
  month: string;
  payable: number;
  prepayment: number;
  paymentTurnoverDays: number | null;
  payableTurnoverDays: number | null;
}

const rawData: PaymentData[] = [
  { month: '1月', payable: 1450, prepayment: 450, paymentTurnoverDays: 63, payableTurnoverDays: 72 },
  { month: '2月', payable: 1320, prepayment: 420, paymentTurnoverDays: 70, payableTurnoverDays: 74 },
  { month: '3月', payable: 1775, prepayment: 550, paymentTurnoverDays: 61, payableTurnoverDays: 75 },
  { month: '4月', payable: 1837, prepayment: 580, paymentTurnoverDays: 60, payableTurnoverDays: 76 },
  { month: '5月', payable: 1750, prepayment: 540, paymentTurnoverDays: 65, payableTurnoverDays: 81 },
  { month: '6月', payable: 1659, prepayment: 510, paymentTurnoverDays: 73, payableTurnoverDays: 81 },
  { month: '7月', payable: 1734, prepayment: 530, paymentTurnoverDays: 75, payableTurnoverDays: 81 },
  { month: '8月', payable: 1752, prepayment: 560, paymentTurnoverDays: 74, payableTurnoverDays: 81 },
  { month: '9月', payable: 1683, prepayment: 598, paymentTurnoverDays: null, payableTurnoverDays: null },
];

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const PaymentAnalysis: React.FC = () => {
  const [metric, setMetric] = useState<'total' | 'payable' | 'prepayment'>('total');
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '付款周转天数': true,
    '应付周转天数': true,
  });

  const options = [
      { label: '付款余额 (预付+应付)', value: 'total' },
      { label: '应付余额', value: 'payable' },
      { label: '预付总额', value: 'prepayment' },
  ];

  const processedData = useMemo(() => {
    return rawData.map(d => {
        let amount = 0;
        if (metric === 'total') amount = d.payable + d.prepayment;
        else if (metric === 'payable') amount = d.payable;
        else if (metric === 'prepayment') amount = d.prepayment;

        return {
            ...d,
            displayAmount: amount,
        };
    });
  }, [metric]);

  const handleLegendClick = (e: any) => {
    const { value } = e;
    if (visibleLines.hasOwnProperty(value)) {
      setVisibleLines(prev => ({
        ...prev,
        [value]: !prev[value]
      }));
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-sm text-xs">
          <p className="font-bold text-gray-900 dark:text-white mb-1">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
              <span>{p.name}:</span>
              <span className="font-semibold">
                {p.name.includes('天数') ? `${p.value} 天` : `${new Intl.NumberFormat().format(p.value)} 万`}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const currentLabel = options.find(o => o.value === metric)?.label;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            付款业务分析
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                备注：付款余额包含“预付+应付”，仅限物料供应商
            </span>
        </div>

        <div className="relative">
            <select
                value={metric}
                onChange={(e) => setMetric(e.target.value as any)}
                className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            >
                {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer>
            <ComposedChart data={processedData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                <YAxis 
                    yAxisId="left" 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
                />
                <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    domain={[0, 100]}
                    label={{ value: '天数', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} onClick={handleLegendClick} wrapperStyle={{ cursor: 'pointer' }}/>
                
                {/* Amount Bar */}
                <Bar 
                    yAxisId="left" 
                    dataKey="displayAmount" 
                    name={currentLabel} 
                    fill="#fdba74" // Orange/Peach
                    barSize={30} 
                    radius={[4, 4, 0, 0]}
                >
                    <LabelList dataKey="displayAmount" position="top" fill="#ea580c" fontSize={10} fontWeight="bold" />
                </Bar>

                {/* Payable Turnover Days Line */}
                <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="payableTurnoverDays" 
                    name="应付周转天数" 
                    stroke="#f97316" // Dark Orange
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    connectNulls
                    hide={!visibleLines['应付周转天数']}
                >
                    <LabelList dataKey="payableTurnoverDays" position="top" offset={10} fill="#f97316" fontSize={10} />
                </Line>

                {/* Payment Turnover Days Line */}
                <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="paymentTurnoverDays" 
                    name="付款周转天数" 
                    stroke="#86efac" // Light Green
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#86efac', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    connectNulls
                    hide={!visibleLines['付款周转天数']}
                >
                    <LabelList dataKey="paymentTurnoverDays" position="bottom" offset={10} fill="#16a34a" fontSize={10} />
                </Line>
            </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PaymentAnalysis;
