
import React, { useState } from 'react';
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

interface ARData {
  month: string;
  arBalance: number;
  overdueRatio: number;
  overdueAmount: number;
}

const data: ARData[] = [
  { month: '1月', arBalance: 2248, overdueRatio: 13, overdueAmount: 292 },
  { month: '2月', arBalance: 2681, overdueRatio: 8, overdueAmount: 214 },
  { month: '3月', arBalance: 3322, overdueRatio: 10, overdueAmount: 332 },
  { month: '4月', arBalance: 3047, overdueRatio: 7, overdueAmount: 213 },
  { month: '5月', arBalance: 3100, overdueRatio: 10, overdueAmount: 310 },
  { month: '6月', arBalance: 3588, overdueRatio: 14, overdueAmount: 502 },
  { month: '7月', arBalance: 3144, overdueRatio: 10, overdueAmount: 314 },
  { month: '8月', arBalance: 3332, overdueRatio: 12, overdueAmount: 400 },
  { month: '9月', arBalance: 3488, overdueRatio: 18, overdueAmount: 618 }, // Matched to image text
];

const AccountsReceivableAnalysis: React.FC = () => {
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '逾期占比': true,
  });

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
                {p.name.includes('占比') ? `${p.value}%` : `${p.value} 万`}
              </span>
            </p>
          ))}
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
            应收账款指标
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                数据来源：收款
            </span>
        </div>
      </div>

      <div className="h-[400px] w-full">
            <ResponsiveContainer>
                <ComposedChart data={data} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} unit="%" domain={[0, 25]} label={{ value: '占比', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} onClick={handleLegendClick} wrapperStyle={{ cursor: 'pointer' }}/>
                    
                    <Bar 
                        yAxisId="left" 
                        dataKey="arBalance" 
                        name="应收余额" 
                        fill="#fdba74" // Light Orange
                        barSize={30} 
                        radius={[4, 4, 0, 0]}
                    >
                        <LabelList dataKey="arBalance" position="top" fill="#ea580c" fontSize={10} />
                    </Bar>

                    <Bar 
                        yAxisId="left" 
                        dataKey="overdueAmount" 
                        name="逾期金额" 
                        fill="#fca5a5" // Light Red/Pink
                        barSize={30} 
                        radius={[4, 4, 0, 0]}
                    >
                       <LabelList dataKey="overdueAmount" position="top" fill="#ef4444" fontSize={10} />
                    </Bar>
                    
                    <Line 
                        yAxisId="right" 
                        type="monotone" 
                        dataKey="overdueRatio" 
                        name="逾期占比" 
                        stroke="#60a5fa" // Blue
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#60a5fa', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6 }}
                        hide={!visibleLines['逾期占比']}
                    >
                        <LabelList dataKey="overdueRatio" position="top" offset={10} fill="#3b82f6" fontSize={10} formatter={(val: number) => `${val}%`} />
                    </Line>
                </ComposedChart>
            </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AccountsReceivableAnalysis;
