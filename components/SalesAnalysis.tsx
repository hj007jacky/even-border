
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

interface SalesAnalysisProps {
  rawData: FinancialReportData[];
}

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const SalesAnalysis: React.FC<SalesAnalysisProps> = ({ rawData }) => {
  const [selectedDepartment, setSelectedDepartment] = useState('全部');
  // Updated state keys to match new labels
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '同比增长率': true,
    '环比增长率': true,
  });

  const departments = ['全部', '大客户部', '业务开发部', '数字营销部', '数字营销部/国内', '数字营销部/国际'];

  const processedData = useMemo(() => {
    return rawData.map((d, index, arr) => {
      let current = 0;
      let lastYear = 0;

      // Helper to calculate estimated LY based on target ratio since LY is only available as a total
      const calculateLY = (currentTarget: number) => {
          const totalTarget = d.keyAccountTarget + d.businessDevTarget + d.digitalMarketingTarget;
          const ratio = totalTarget > 0 ? currentTarget / totalTarget : 0;
          return d.lastYearSamePeriod * ratio;
      };

      // Determine Current Sales and Last Year (Estimated) based on selection
      if (selectedDepartment === '全部') {
        current = d.salesAmount;
        lastYear = d.lastYearSamePeriod;
      } else if (selectedDepartment === '大客户部') {
        current = d.keyAccountSales;
        lastYear = calculateLY(d.keyAccountTarget);
      } else if (selectedDepartment === '业务开发部') {
        current = d.businessDevSales;
        lastYear = calculateLY(d.businessDevTarget);
      } else if (selectedDepartment === '数字营销部') {
        current = d.digitalMarketingSales;
        lastYear = calculateLY(d.digitalMarketingTarget);
      } else if (selectedDepartment === '数字营销部/国内') {
        // Simulation: Assume 60% is Domestic
        current = d.digitalMarketingSales * 0.6;
        lastYear = calculateLY(d.digitalMarketingTarget * 0.6);
      } else if (selectedDepartment === '数字营销部/国际') {
         // Simulation: Assume 40% is International
        current = d.digitalMarketingSales * 0.4;
        lastYear = calculateLY(d.digitalMarketingTarget * 0.4);
      }

      // Calculate Previous Month's Current Sales for MoM
      let prevCurrent = 0;
      if (index > 0) {
          const prevD = arr[index - 1];
          if (selectedDepartment === '全部') prevCurrent = prevD.salesAmount;
          else if (selectedDepartment === '大客户部') prevCurrent = prevD.keyAccountSales;
          else if (selectedDepartment === '业务开发部') prevCurrent = prevD.businessDevSales;
          else if (selectedDepartment === '数字营销部') prevCurrent = prevD.digitalMarketingSales;
          else if (selectedDepartment === '数字营销部/国内') prevCurrent = prevD.digitalMarketingSales * 0.6;
          else if (selectedDepartment === '数字营销部/国际') prevCurrent = prevD.digitalMarketingSales * 0.4;
      }

      const mom = index > 0 && prevCurrent > 0 ? ((current - prevCurrent) / prevCurrent) * 100 : 0;
      const yoy = lastYear > 0 ? ((current - lastYear) / lastYear) * 100 : 0;

      return {
        month: d.month,
        current,
        lastYear,
        currentDisplay: Number((current / 10000).toFixed(0)), // Unit: Wan
        lastYearDisplay: Number((lastYear / 10000).toFixed(0)), // Unit: Wan
        mom: Number(mom.toFixed(1)),
        yoy: Number(yoy.toFixed(1)),
        momChart: index === 0 ? null : Number(mom.toFixed(1))
      };
    });
  }, [rawData, selectedDepartment]);

  const handleLegendClick = (e: any) => {
    const { value } = e;
    if (value === '同比增长率' || value === '环比增长率') {
      setVisibleLines(prev => ({
        ...prev,
        [value]: !prev[value]
      }));
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-wrap justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-2">
        <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            销售总额趋势 (同比&环比)
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">单位：万元</span>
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
                 label={{ value: '增长率', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
               />
               <Tooltip 
                 formatter={(value: any, name: string) => {
                     if (name === '同比增长率' || name === '环比增长率') return [`${value}%`, name];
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
               
               {/* Last Year Bar: Lighter Blue */}
               <Bar yAxisId="left" dataKey="lastYearDisplay" name="2024年" fill="#93c5fd" barSize={20} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="lastYearDisplay" position="top" fill="#9ca3af" fontSize={10} />
               </Bar>
               
               {/* Current Year Bar: Primary Blue */}
               <Bar yAxisId="left" dataKey="currentDisplay" name="2025年" fill="#3b82f6" barSize={20} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="currentDisplay" position="top" fill="#3b82f6" fontSize={10} fontWeight="bold" />
               </Bar>
               
               {/* YoY Line: Amber for distinct contrast */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="yoy" 
                 name="同比增长率" 
                 stroke="#f59e0b" 
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines['同比增长率']}
               >
                 <LabelList dataKey="yoy" position="top" offset={10} fill="#f59e0b" fontSize={10} formatter={(val: number) => `${val}%`} />
               </Line>
               
               {/* MoM Line: Emerald for distinct contrast */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="momChart" 
                 name="环比增长率" 
                 stroke="#10b981" 
                 strokeWidth={3} 
                 connectNulls 
                 dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines['环比增长率']}
               >
                 <LabelList dataKey="momChart" position="top" offset={10} fill="#10b981" fontSize={10} formatter={(val: number) => `${val}%`} />
               </Line>
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesAnalysis;
