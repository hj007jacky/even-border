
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
  Cell,
} from 'recharts';

interface InventoryData {
  month: string;
  baseAmount: number; // Total inventory for the month
  amount: number; // Calculated amount based on filters
  growthRate: number | null;
  share: number; // Percentage share of total
}

// Base data representing Global Total Inventory
const baseRawData = [
  { month: '年初', amount: 1847 },
  { month: '1月', amount: 1850 },
  { month: '2月', amount: 1908 },
  { month: '3月', amount: 1894 },
  { month: '4月', amount: 1970 },
  { month: '5月', amount: 1925 },
  { month: '6月', amount: 1937 },
  { month: '7月', amount: 1981 },
  { month: '8月', amount: 2039 },
  { month: '9月', amount: 1947 },
];

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const InventoryAnalysis: React.FC = () => {
  const [selectedBrand, setSelectedBrand] = useState('全部');
  const [selectedWarehouse, setSelectedWarehouse] = useState('全部库');
  
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '库存增长率': true,
    '库存占比': true,
  });

  const brands = ['全部', '代理品牌', '非代理品牌', '国产*'];
  const warehouses = ['全部库', '活跃库', '待处理库', '呆滞库'];

  const processedData = useMemo(() => {
    // 1. Determine Brand Ratio
    let brandRatio = 1;
    if (selectedBrand === '代理品牌') brandRatio = 0.38;
    else if (selectedBrand === '非代理品牌') brandRatio = 0.09;
    else if (selectedBrand === '国产*') brandRatio = 0.52;

    // 2. Determine Warehouse Ratio
    // Simulated distribution: Active ~70%, Pending ~20%, Stagnant ~10%
    let warehouseRatio = 1;
    if (selectedWarehouse === '活跃库') warehouseRatio = 0.70;
    else if (selectedWarehouse === '待处理库') warehouseRatio = 0.20;
    else if (selectedWarehouse === '呆滞库') warehouseRatio = 0.10;

    const combinedRatio = brandRatio * warehouseRatio;

    return baseRawData.map((d, index, arr) => {
        // Apply combined ratio to amount
        const amount = Number((d.amount * combinedRatio).toFixed(0));
        
        // Calculate Share relative to the Total Base Amount of that month
        const share = d.amount > 0 ? (amount / d.amount) * 100 : 0;

        // Calculate Growth Rate based on the filtered amount
        let growthRate: number | null = null;
        if (index > 0) {
            const prevAmount = Number((arr[index - 1].amount * combinedRatio).toFixed(0));
            if (prevAmount > 0) {
                growthRate = ((amount - prevAmount) / prevAmount) * 100;
            }
        }

        return {
            month: d.month,
            baseAmount: d.amount,
            amount,
            growthRate: growthRate !== null ? Number(growthRate.toFixed(1)) : null,
            share: Number(share.toFixed(1)),
        };
    });
  }, [selectedBrand, selectedWarehouse]);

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
                {p.name.includes('率') || p.name.includes('占比') ? `${p.value}%` : `${p.value} 万`}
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
            库存余额
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                单位：万元
            </span>
        </div>

        <div className="flex flex-wrap gap-2">
            {/* Brand Filter */}
            <div className="relative">
                <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                    {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>

            {/* Warehouse Filter */}
            <div className="relative">
                <select
                    value={selectedWarehouse}
                    onChange={(e) => setSelectedWarehouse(e.target.value)}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                    {warehouses.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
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
                    label={{ value: '金额', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
                />
                <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={false} 
                    tickLine={false} 
                    unit="%"
                    domain={['auto', 'auto']}
                    label={{ value: '百分比', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} onClick={handleLegendClick} wrapperStyle={{ cursor: 'pointer' }}/>
                
                {/* Inventory Amount Bar */}
                <Bar 
                    yAxisId="left" 
                    dataKey="amount" 
                    name="库存余额" 
                    barSize={30} 
                    radius={[4, 4, 0, 0]}
                >
                    {processedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#fdba74' : '#bbf7d0'} />
                    ))}
                    <LabelList dataKey="amount" position="top" fill="#374151" fontSize={10} fontWeight="bold" />
                </Bar>

                {/* Growth Rate Line - Grey */}
                <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="growthRate" 
                    name="库存增长率" 
                    stroke="#9ca3af" 
                    strokeWidth={2} 
                    dot={{ r: 4, fill: '#9ca3af', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    connectNulls
                    hide={!visibleLines['库存增长率']}
                >
                    <LabelList 
                        dataKey="growthRate" 
                        position="top" 
                        offset={10} 
                        fill="#6b7280" 
                        fontSize={10} 
                        formatter={(val: number) => val !== null ? `${val}%` : ''}
                    />
                </Line>

                {/* Inventory Share Line - Purple */}
                <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="share" 
                    name="库存占比" 
                    stroke="#8b5cf6" 
                    strokeWidth={2} 
                    dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} 
                    activeDot={{ r: 6 }}
                    hide={!visibleLines['库存占比']}
                >
                    {/* Only show share label if it's not 100% (or trivially close) to reduce clutter */}
                    <LabelList 
                        dataKey="share" 
                        position="bottom" 
                        offset={10} 
                        fill="#8b5cf6" 
                        fontSize={10} 
                        formatter={(val: number) => Math.abs(val - 100) > 0.1 ? `${val}%` : ''}
                    />
                </Line>
            </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default InventoryAnalysis;
