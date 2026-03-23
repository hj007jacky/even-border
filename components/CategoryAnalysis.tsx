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

interface CategoryData {
  month: string;
  sales: number;
  gpRate: number;
  grossProfit: number;
  isTotal?: boolean;
}

const CATEGORY_MAP: Record<string, string[]> = {
  '五金件': ['全部', '拉手', '锁具', '合页', '缓冲器'],
  '紧固件': ['全部', '螺钉', '螺栓', '螺母', '垫圈'],
};

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月'];

// Deterministic pseudo-random helper
const getFactor = (seed: string, min: number, max: number) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  const x = Math.sin(h) * 10000;
  const r = x - Math.floor(x);
  return min + r * (max - min);
};

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
  </svg>
);

const CategoryAnalysis: React.FC = () => {
  const [selectedL1, setSelectedL1] = useState<string>('五金件');
  const [selectedL2, setSelectedL2] = useState<string>('全部');

  const subcategories = CATEGORY_MAP[selectedL1];

  const chartData = useMemo(() => {
    const generateMonthData = (cat: string, sub: string, month: string, idx: number) => {
      const seed = `${cat}-${sub}-${month}`;
      const baseSales = cat === '五金件' ? 40 : 130;
      const sales = getFactor(seed, baseSales * 0.7, baseSales * 1.3);
      const gpRate = getFactor(seed + 'gp', cat === '五金件' ? 35 : 20, cat === '五金件' ? 50 : 30);
      const grossProfit = sales * (gpRate / 100);
      return { month, sales, gpRate, grossProfit };
    };

    let result: CategoryData[] = [];

    if (selectedL2 === '全部') {
      // Aggregate all subcategories for the current L1
      const subList = subcategories.filter(s => s !== '全部');
      result = MONTHS.map((month, idx) => {
        let monthSales = 0;
        let monthGP = 0;
        subList.forEach(sub => {
          const d = generateMonthData(selectedL1, sub, month, idx);
          monthSales += d.sales;
          monthGP += d.grossProfit;
        });
        return {
          month,
          sales: Number(monthSales.toFixed(2)),
          grossProfit: Number(monthGP.toFixed(2)),
          gpRate: Number(((monthGP / monthSales) * 100).toFixed(1)),
        };
      });
    } else {
      // Show specific subcategory
      result = MONTHS.map((month, idx) => {
        const d = generateMonthData(selectedL1, selectedL2, month, idx);
        return {
          month,
          sales: Number(d.sales.toFixed(2)),
          grossProfit: Number(d.grossProfit.toFixed(2)),
          gpRate: Number(d.gpRate.toFixed(1)),
        };
      });
    }

    // Add Total Node
    const totalSales = result.reduce((acc, cur) => acc + cur.sales, 0);
    const totalGP = result.reduce((acc, cur) => acc + cur.grossProfit, 0);
    const totalGpRate = totalSales > 0 ? (totalGP / totalSales) * 100 : 0;

    result.push({
      month: '合计',
      sales: Number(totalSales.toFixed(2)),
      grossProfit: Number(totalGP.toFixed(2)),
      gpRate: Number(totalGpRate.toFixed(1)),
      isTotal: true,
    });

    return result;
  }, [selectedL1, selectedL2, subcategories]);

  const handleL1Change = (val: string) => {
    setSelectedL1(val);
    setSelectedL2('全部'); // Reset L2 when L1 changes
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
                {p.unit === '%' ? `${p.value}%` : `${p.value} 万`}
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
            品类销售分析
          </h2>
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            当前展示: {selectedL1} - {selectedL2}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Level 1 Filter */}
          <div className="relative">
            <select
              value={selectedL1}
              onChange={(e) => handleL1Change(e.target.value)}
              className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-xs sm:text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            >
              {Object.keys(CATEGORY_MAP).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>

          {/* Level 2 Filter */}
          <div className="relative">
            <select
              value={selectedL2}
              onChange={(e) => setSelectedL2(e.target.value)}
              className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-xs sm:text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
            >
              {subcategories.map(sub => <option key={sub} value={sub}>{sub}</option>)}
            </select>
            <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer>
          <ComposedChart data={chartData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} unit="%" domain={[0, 70]} label={{ value: '毛利率', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" height={36} />
            
            <Bar 
              yAxisId="left" 
              dataKey="sales" 
              name="收入" 
              fill="#fdba74" // Orange-300
              barSize={20} 
              radius={[4, 4, 0, 0]}
            >
              <LabelList dataKey="sales" position="top" fill="#6b7280" fontSize={10} formatter={(val: number) => Number(val.toFixed(0))} />
            </Bar>

            <Bar 
              yAxisId="left" 
              dataKey="grossProfit" 
              name="毛利" 
              fill="#d8b4fe" // Purple-300
              barSize={20} 
              radius={[4, 4, 0, 0]}
            >
              <LabelList dataKey="grossProfit" position="top" fill="#6b7280" fontSize={10} formatter={(val: number) => Number(val.toFixed(0))} />
            </Bar>
            
            <Line 
              yAxisId="right" 
              type="monotone" 
              dataKey="gpRate" 
              name="毛利率" 
              stroke="#84cc16" // Lime-500
              strokeWidth={3} 
              dot={{ r: 4, fill: '#84cc16', strokeWidth: 2, stroke: '#fff' }} 
              activeDot={{ r: 6 }}
            >
              <LabelList dataKey="gpRate" position="top" offset={10} fill="#84cc16" fontSize={10} formatter={(val: number) => `${val}%`} />
            </Line>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CategoryAnalysis;