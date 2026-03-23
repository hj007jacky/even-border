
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
import type { FinancialReportData } from '../types';

interface EvSalesAnalysisProps {
  rawData: FinancialReportData[];
}

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const EvSalesAnalysis: React.FC<EvSalesAnalysisProps> = ({ rawData }) => {
  const [selectedChannel, setSelectedChannel] = useState('全部');
  const [selectedDepartment, setSelectedDepartment] = useState('全部');
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '毛利率': true,
    'EV销售占比': true,
  });

  const channels = ['全部', '美国', '去除美国'];
  const departments = ['全部', '大客户部', '业务开发部', '数字营销部', '数字营销部/国内', '数字营销部/国际'];

  // deterministic pseudo-random helper
  const getFactor = (seed: number, min: number, max: number) => {
      const x = Math.sin(seed) * 10000;
      const r = x - Math.floor(x);
      return min + r * (max - min);
  };

  const processedData = useMemo(() => {
    return rawData.map((d, index) => {
      let scopeTotalSales = 0;
      
      // 1. Determine Total Sales based on Department Scope
      if (selectedDepartment === '全部') {
        scopeTotalSales = d.salesAmount;
      } else if (selectedDepartment === '大客户部') {
        scopeTotalSales = d.keyAccountSales;
      } else if (selectedDepartment === '业务开发部') {
        scopeTotalSales = d.businessDevSales;
      } else if (selectedDepartment === '数字营销部') {
        scopeTotalSales = d.digitalMarketingSales;
      } else if (selectedDepartment === '数字营销部/国内') {
        scopeTotalSales = d.digitalMarketingSales * 0.6;
      } else if (selectedDepartment === '数字营销部/国际') {
        scopeTotalSales = d.digitalMarketingSales * 0.4;
      }

      // 2. Determine EV Share Base Factor based on Department (Simulated)
      let evShareBase = 0.55; // Default ~55%
      if (selectedDepartment === '大客户部') evShareBase = 0.64;
      if (selectedDepartment === '业务开发部') evShareBase = 0.20;
      if (selectedDepartment === '数字营销部') evShareBase = 0.50;
      if (selectedDepartment === '数字营销部/国内') evShareBase = 0.18;
      if (selectedDepartment === '数字营销部/国际') evShareBase = 0.88;

      // Apply seasonality/randomness to EV share
      const evShareFactor = evShareBase * getFactor(index + 100, 0.9, 1.1);
      
      // Calculate EV Sales before Channel Filter
      let totalEvSales = scopeTotalSales * evShareFactor;

      // 3. Apply Channel Logic (Simulated)
      // Assume 'USA' accounts for ~30% of total sales, but maybe different for EV.
      // Let's assume USA is 25% of EV Sales.
      const usaEvRatio = 0.25;
      const usaTotalRatio = 0.30;

      let finalEvSales = totalEvSales;
      let finalScopeSales = scopeTotalSales;

      if (selectedChannel === '美国') {
          finalEvSales = totalEvSales * usaEvRatio;
          finalScopeSales = scopeTotalSales * usaTotalRatio;
      } else if (selectedChannel === '去除美国') {
          finalEvSales = totalEvSales * (1 - usaEvRatio);
          finalScopeSales = scopeTotalSales * (1 - usaTotalRatio);
      }

      // 4. Calculate Metrics
      const evSalesDisplay = Number((finalEvSales / 10000).toFixed(0)); // Wan
      // EV Sales Share = EV Sales / Scope Total Sales (within the channel)
      const evShare = finalScopeSales > 0 ? (finalEvSales / finalScopeSales) * 100 : 0;
      
      // EV GP Rate Simulation: usually high ~50%
      // Department adjustments
      let gpBase = 50;
      if (selectedDepartment === '业务开发部') gpBase = 56;
      if (selectedDepartment === '数字营销部/国内') gpBase = 54;
      if (selectedDepartment === '数字营销部/国际') gpBase = 45;
      
      const evGpRate = gpBase * getFactor(index + 200, 0.95, 1.05);

      return {
        month: d.month,
        evSales: finalEvSales,
        evSalesDisplay,
        evShare: Number(evShare.toFixed(1)),
        evGpRate: Number(evGpRate.toFixed(1)),
      };
    });
  }, [rawData, selectedDepartment, selectedChannel]);

  const handleLegendClick = (e: any) => {
    const { value } = e;
    if (visibleLines.hasOwnProperty(value)) {
      setVisibleLines(prev => ({
        ...prev,
        [value]: !prev[value]
      }));
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-wrap justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            EV产品销售 - {selectedDepartment === '全部' ? '总' : selectedDepartment}
            </h2>
             <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">单位：万元 / 百分比</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
            <div className="relative">
                <select
                    value={selectedChannel}
                    onChange={(e) => setSelectedChannel(e.target.value)}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                    {channels.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>

            <div className="relative">
                <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                    {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
        </div>
      </div>
      
      <div className="h-[400px] w-full">
         <ResponsiveContainer>
            <ComposedChart data={processedData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
               <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
               <XAxis 
                 dataKey="month" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={{ stroke: '#e5e7eb' }} 
                 tickLine={false} 
               />
               <YAxis 
                 yAxisId="left" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 label={{ value: '销售额', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
               />
               <YAxis 
                 yAxisId="right" 
                 orientation="right" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 unit="%"
                 domain={[0, 100]}
                 label={{ value: '百分比', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
               />
               <Tooltip 
                 formatter={(value: any, name: string) => {
                     if (name === '毛利率' || name === 'EV销售占比') return [`${value}%`, name];
                     return [`${value} 万`, name];
                 }}
                 contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                 labelStyle={{ color: '#374151', fontWeight: 'bold' }}
               />
               <Legend 
                 verticalAlign="top" 
                 height={36}
                 onClick={handleLegendClick}
                 wrapperStyle={{ cursor: 'pointer' }}
               />
               
               {/* EV Sales Bar: Light Purple/Lavender */}
               <Bar yAxisId="left" dataKey="evSalesDisplay" name="EV销售额" fill="#c4b5fd" barSize={30} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="evSalesDisplay" position="top" fill="#8b5cf6" fontSize={10} fontWeight="bold" />
               </Bar>
               
               {/* GP Rate Line: Red */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="evGpRate" 
                 name="毛利率" 
                 stroke="#ff0000" 
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#ff0000', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines['毛利率']}
               >
                 <LabelList dataKey="evGpRate" position="top" offset={10} fill="#ff0000" fontSize={10} formatter={(val: number) => `${val}%`} />
               </Line>
               
               {/* EV Share Line: Brown/Pinkish */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="evShare" 
                 name="EV销售占比" 
                 stroke="#d8a48f" 
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#d8a48f', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines['EV销售占比']}
               >
                 <LabelList dataKey="evShare" position="bottom" offset={10} fill="#d8a48f" fontSize={10} formatter={(val: number) => `${val}%`} />
               </Line>
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EvSalesAnalysis;
