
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
  ReferenceLine,
} from 'recharts';

interface ExpenseData {
  month: string;
  management: number;
  sales: number;
  financial: number;
}

const rawData: ExpenseData[] = [
  { month: '1月', management: 32, sales: 45, financial: 5 },
  { month: '2月', management: 30, sales: 42, financial: 4 },
  { month: '3月', management: 35, sales: 55, financial: 6 },
  { month: '4月', management: 33, sales: 50, financial: 5 },
  { month: '5月', management: 34, sales: 52, financial: 5 },
  { month: '6月', management: 36, sales: 58, financial: 7 },
  { month: '7月', management: 38, sales: 60, financial: 6 },
  { month: '8月', management: 35, sales: 55, financial: 5 },
  { month: '9月', management: 37, sales: 62, financial: 6 },
  { month: '10月', management: 39, sales: 65, financial: 8 },
  { month: '11月', management: 40, sales: 68, financial: 7 },
  { month: '12月', management: 45, sales: 75, financial: 10 },
];

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const ExpenseAnalysis: React.FC = () => {
  const [expenseType, setExpenseType] = useState<'all' | 'management' | 'sales' | 'financial'>('all');

  const options = [
      { label: '全部费用', value: 'all' },
      { label: '管理费用', value: 'management' },
      { label: '销售费用', value: 'sales' },
      { label: '财务费用', value: 'financial' },
  ];

  const processedData = useMemo(() => {
    // 1. Calculate Monthly Totals based on selection
    const dataWithAmount = rawData.map(d => {
        let amount = 0;
        if (expenseType === 'all') amount = d.management + d.sales + d.financial;
        else if (expenseType === 'management') amount = d.management;
        else if (expenseType === 'sales') amount = d.sales;
        else if (expenseType === 'financial') amount = d.financial;
        
        return { ...d, amount };
    });

    // 2. Calculate Yearly Average
    const totalExpense = dataWithAmount.reduce((sum, item) => sum + item.amount, 0);
    const averageExpense = dataWithAmount.length > 0 ? totalExpense / dataWithAmount.length : 0;

    // 3. Calculate Ratio for each month
    return {
        chartData: dataWithAmount.map(d => ({
            ...d,
            ratio: averageExpense > 0 ? (d.amount / averageExpense) * 100 : 0,
        })),
        averageExpense
    };
  }, [expenseType]);

  const { chartData, averageExpense } = processedData;
  const currentLabel = options.find(o => o.value === expenseType)?.label;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-sm text-xs">
          <p className="font-bold text-gray-900 dark:text-white mb-1">{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
              <span>{p.name}:</span>
              <span className="font-semibold">
                {p.name.includes('占比') ? `${p.value.toFixed(1)}%` : `${p.value} 万`}
              </span>
            </p>
          ))}
          <div className="mt-1 pt-1 border-t border-gray-100 dark:border-gray-700">
             <p className="text-gray-500">全年平均: {averageExpense.toFixed(1)} 万</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            费用支出分析
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                单位：万元
            </span>
        </div>

        <div className="relative">
            <select
                value={expenseType}
                onChange={(e) => setExpenseType(e.target.value as any)}
                className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            >
                {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer>
            <ComposedChart data={chartData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                <YAxis 
                    yAxisId="left" 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    label={{ value: '金额', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
                />
                <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    unit="%"
                    domain={[0, 'auto']}
                    label={{ value: '占比 (vs平均)', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ cursor: 'pointer' }}/>
                
                <Bar 
                    yAxisId="left" 
                    dataKey="amount" 
                    name={currentLabel} 
                    fill="#f87171" // Red-400
                    barSize={30} 
                    radius={[4, 4, 0, 0]}
                >
                    <LabelList dataKey="amount" position="top" fill="#dc2626" fontSize={10} fontWeight="bold" />
                </Bar>

                {/* Average Reference Line */}
                <ReferenceLine yAxisId="left" y={averageExpense} stroke="#9ca3af" strokeDasharray="3 3" label={{ position: 'insideBottomRight', value: '平均值', fill: '#9ca3af', fontSize: 10 }} />

                <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="ratio" 
                    name="与平均值占比" 
                    stroke="#60a5fa" // Blue-400
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#60a5fa', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                >
                    <LabelList 
                        dataKey="ratio" 
                        position="top" 
                        offset={10} 
                        fill="#3b82f6" 
                        fontSize={10} 
                        formatter={(val: number) => `${val.toFixed(0)}%`}
                    />
                </Line>
            </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ExpenseAnalysis;
