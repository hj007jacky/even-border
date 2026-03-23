
import React, { useState, useMemo } from 'react';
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

interface ProcurementData {
  month: string;
  value2024: number;
  value2025: number;
  yoyRate: number;
  momRate: number | null;
}

const baseData: ProcurementData[] = [
  { month: '1月', value2024: 576, value2025: 705, yoyRate: 22, momRate: null },
  { month: '2月', value2024: 328, value2025: 718, yoyRate: 119, momRate: 2 },
  { month: '3月', value2024: 482, value2025: 718, yoyRate: 49, momRate: 0 },
  { month: '4月', value2024: 637, value2025: 791, yoyRate: 24, momRate: 10 },
  { month: '5月', value2024: 635, value2025: 645, yoyRate: 2, momRate: -18 },
  { month: '6月', value2024: 483, value2025: 727, yoyRate: 51, momRate: 13 },
  { month: '7月', value2024: 694, value2025: 855, yoyRate: 23, momRate: 18 },
  { month: '8月', value2024: 520, value2025: 670, yoyRate: 29, momRate: -22 },
  { month: '9月', value2024: 593, value2025: 689, yoyRate: 16, momRate: 3 },
  { month: '10月', value2024: 610, value2025: 720, yoyRate: 18, momRate: 4.5 },
  { month: '11月', value2024: 650, value2025: 780, yoyRate: 20, momRate: 8.3 },
  { month: '12月', value2024: 700, value2025: 820, yoyRate: 17, momRate: 5.1 },
];

const ProcurementAnalysis: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState('2025');
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '同比增长率': true,
    '环比增长率': true,
  });

  const chartData = useMemo(() => {
    // 简单模拟不同年份的数据变化
    const factor = selectedYear === '2024' ? 0.8 : 1;
    return baseData.map(d => ({
        ...d,
        value2025: d.value2025 * factor,
        yoyRate: d.yoyRate * (factor < 1 ? 0.7 : 1)
    }));
  }, [selectedYear]);

  const handleLegendClick = (e: any) => {
    const { value } = e;
    if (visibleLines.hasOwnProperty(value)) {
      setVisibleLines(prev => ({ ...prev, [value]: !prev[value] }));
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">采购总额趋势 (12个月滚动)</h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">取数来源：入库单</span>
        </div>
        <div className="relative">
            <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
                <option value="2025">2025 年度</option>
                <option value="2024">2024 年度</option>
            </select>
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer>
            <ComposedChart data={chartData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip />
                <Legend verticalAlign="top" height={36} onClick={handleLegendClick} wrapperStyle={{ cursor: 'pointer' }}/>
                <Bar yAxisId="left" dataKey="value2024" name="2024年" fill="#fdba74" barSize={20} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="value2025" name="2025年实际/预测" fill="#9ca3af" barSize={20} radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="yoyRate" name="同比增长率" stroke="#ef4444" strokeWidth={3} hide={!visibleLines['同比增长率']} />
                <Line yAxisId="right" type="monotone" dataKey="momRate" name="环比增长率" stroke="#3b82f6" strokeWidth={3} hide={!visibleLines['环比增长率']} />
            </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProcurementAnalysis;
