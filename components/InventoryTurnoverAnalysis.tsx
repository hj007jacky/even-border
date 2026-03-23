
import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from 'recharts';

interface TurnoverData {
  month: string;
  totalDays: number;
  activeDays: number;
  activeExAgroDays: number;
}

// 扩展至 12 个月数据
const data: TurnoverData[] = [
  { month: '1月', totalDays: 75, activeDays: 58, activeExAgroDays: 60 },
  { month: '2月', totalDays: 78, activeDays: 60, activeExAgroDays: 62 },
  { month: '3月', totalDays: 72, activeDays: 55, activeExAgroDays: 58 },
  { month: '4月', totalDays: 70, activeDays: 53, activeExAgroDays: 56 },
  { month: '5月', totalDays: 74, activeDays: 56, activeExAgroDays: 59 },
  { month: '6月', totalDays: 71, activeDays: 54, activeExAgroDays: 57 },
  { month: '7月', totalDays: 68, activeDays: 50, activeExAgroDays: 53 },
  { month: '8月', totalDays: 66, activeDays: 49, activeExAgroDays: 52 },
  { month: '9月', totalDays: 69, activeDays: 51, activeExAgroDays: 54 },
  { month: '10月', totalDays: 65, activeDays: 48, activeExAgroDays: 50 },
  { month: '11月', totalDays: 63, activeDays: 47, activeExAgroDays: 49 },
  { month: '12月', totalDays: 60, activeDays: 45, activeExAgroDays: 47 },
];

const InventoryTurnoverAnalysis: React.FC = () => {
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '总库存周转天数': true,
    '活跃库周转天数': true,
    '活跃库(除AGRO)': true,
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
                {`${p.value} 天`}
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
            库存周转天数全年趋势
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                单位：天
            </span>
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer>
            <LineChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                <YAxis 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    label={{ value: '天数', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
                    domain={['auto', 'auto']}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} onClick={handleLegendClick} wrapperStyle={{ cursor: 'pointer' }}/>
                
                {/* Line 1: Total Inventory Turnover */}
                <Line 
                    type="monotone" 
                    dataKey="totalDays" 
                    name="总库存周转天数" 
                    stroke="#3b82f6" // Blue
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    hide={!visibleLines['总库存周转天数']}
                >
                    <LabelList 
                        dataKey="totalDays" 
                        position="top" 
                        offset={10} 
                        fill="#3b82f6" 
                        fontSize={10} 
                        formatter={(val: number) => val}
                    />
                </Line>

                {/* Line 2: Active Inventory Turnover */}
                <Line 
                    type="monotone" 
                    dataKey="activeDays" 
                    name="活跃库周转天数" 
                    stroke="#10b981" // Emerald/Green
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    hide={!visibleLines['活跃库周转天数']}
                >
                    <LabelList 
                        dataKey="activeDays" 
                        position="bottom" 
                        offset={10} 
                        fill="#10b981" 
                        fontSize={10} 
                        formatter={(val: number) => val}
                    />
                </Line>

                {/* Line 3: Active Ex-AGRO Turnover */}
                <Line 
                    type="monotone" 
                    dataKey="activeExAgroDays" 
                    name="活跃库(除AGRO)" 
                    stroke="#f59e0b" // Amber/Orange
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    hide={!visibleLines['活跃库(除AGRO)']}
                >
                    <LabelList 
                        dataKey="activeExAgroDays" 
                        position="top" 
                        offset={10} 
                        fill="#f59e0b" 
                        fontSize={10} 
                        formatter={(val: number) => val}
                    />
                </Line>

            </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default InventoryTurnoverAnalysis;
