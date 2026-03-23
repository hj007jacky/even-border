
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

interface GrossProfitAnalysisProps {
  rawData: FinancialReportData[];
}

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const GrossProfitAnalysis: React.FC<GrossProfitAnalysisProps> = ({ rawData }) => {
  const [selectedDepartment, setSelectedDepartment] = useState('全部');
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '毛利同比增长率': true,
    '毛利环比增长率': true,
    '毛利率': true,
  });

  const departments = ['全部', '大客户部', '业务开发部', '数字营销部', '数字营销部/国内', '数字营销部/国际'];

  const processedData = useMemo(() => {
    return rawData.map((d, index, arr) => {
      let currentSales = 0;
      let lastYearSalesEst = 0;
      let currentGPRate = 0;
      let lastYearGPRate = 0;

      // Helper to calculate estimated LY Sales based on target ratio
      const calculateLYSales = (currentTarget: number) => {
          const totalTarget = d.keyAccountTarget + d.businessDevTarget + d.digitalMarketingTarget;
          const ratio = totalTarget > 0 ? currentTarget / totalTarget : 0;
          return d.lastYearSamePeriod * ratio;
      };

      if (selectedDepartment === '全部') {
        currentSales = d.salesAmount;
        // Current GP is explicitly provided in data
        const currentGP = d.grossProfit;
        currentGPRate = currentSales > 0 ? (currentGP / currentSales) * 100 : 0;

        // Estimate Total LY GP by summing departmental estimates
        const kaLYSales = calculateLYSales(d.keyAccountTarget);
        const kaLYGP = kaLYSales * (d.keyAccountLastYearGrossProfitRate / 100);
        
        const bdLYSales = calculateLYSales(d.businessDevTarget);
        const bdLYGP = bdLYSales * (d.businessDevLastYearGrossProfitRate / 100);

        const dmLYSales = calculateLYSales(d.digitalMarketingTarget);
        const dmLYGP = dmLYSales * (d.digitalMarketingLastYearGrossProfitRate / 100);
        
        const totalLYGP = kaLYGP + bdLYGP + dmLYGP;
        
        // Back-calculate blended LY rate if needed, or just use the sum
        lastYearSalesEst = d.lastYearSamePeriod;
        // We will store calculated GP directly
        // Override standard logic for 'All' to use sum of parts
        return processMetrics(d.month, currentGP, totalLYGP, currentGPRate, index, arr, selectedDepartment);
      } 
      
      // For specific departments
      else if (selectedDepartment === '大客户部') {
        currentSales = d.keyAccountSales;
        currentGPRate = d.keyAccountGrossProfitRate;
        lastYearSalesEst = calculateLYSales(d.keyAccountTarget);
        lastYearGPRate = d.keyAccountLastYearGrossProfitRate;
      } else if (selectedDepartment === '业务开发部') {
        currentSales = d.businessDevSales;
        currentGPRate = d.businessDevGrossProfitRate;
        lastYearSalesEst = calculateLYSales(d.businessDevTarget);
        lastYearGPRate = d.businessDevLastYearGrossProfitRate;
      } else if (selectedDepartment === '数字营销部') {
        currentSales = d.digitalMarketingSales;
        currentGPRate = d.digitalMarketingGrossProfitRate;
        lastYearSalesEst = calculateLYSales(d.digitalMarketingTarget);
        lastYearGPRate = d.digitalMarketingLastYearGrossProfitRate;
      } else if (selectedDepartment === '数字营销部/国内') {
        currentSales = d.digitalMarketingSales * 0.6;
        currentGPRate = d.digitalMarketingGrossProfitRate; // Assume same rate
        lastYearSalesEst = calculateLYSales(d.digitalMarketingTarget * 0.6);
        lastYearGPRate = d.digitalMarketingLastYearGrossProfitRate;
      } else if (selectedDepartment === '数字营销部/国际') {
        currentSales = d.digitalMarketingSales * 0.4;
        currentGPRate = d.digitalMarketingGrossProfitRate; // Assume same rate
        lastYearSalesEst = calculateLYSales(d.digitalMarketingTarget * 0.4);
        lastYearGPRate = d.digitalMarketingLastYearGrossProfitRate;
      }

      const currentGP = currentSales * (currentGPRate / 100);
      const lastYearGP = lastYearSalesEst * (lastYearGPRate / 100);

      return processMetrics(d.month, currentGP, lastYearGP, currentGPRate, index, arr, selectedDepartment);
    });
  }, [rawData, selectedDepartment]);

  // Helper to calculate MoM/YoY and format data object
  function processMetrics(
      month: string, 
      currentGP: number, 
      lastYearGP: number, 
      gpRate: number,
      index: number, 
      arr: any[],
      dept: string
  ) {
      // Logic to find previous month's GP for MoM
      let prevGP = 0;
      if (index > 0) {
          // We need to re-calculate previous month's GP using the same logic (simplified here by peeking at raw data again or better: use Memo result? 
          // Since useMemo runs sequentially, we can't easily peek at processedData[index-1] inside the map.
          // Comparison must be done against raw data re-calculation.
          const prevD = arr[index - 1];
          let prevSales = 0;
          let prevRate = 0;
          
          if (dept === '全部') {
             prevGP = prevD.grossProfit;
          } else {
             if (dept === '大客户部') { prevSales = prevD.keyAccountSales; prevRate = prevD.keyAccountGrossProfitRate; }
             else if (dept === '业务开发部') { prevSales = prevD.businessDevSales; prevRate = prevD.businessDevGrossProfitRate; }
             else if (dept === '数字营销部') { prevSales = prevD.digitalMarketingSales; prevRate = prevD.digitalMarketingGrossProfitRate; }
             else if (dept === '数字营销部/国内') { prevSales = prevD.digitalMarketingSales * 0.6; prevRate = prevD.digitalMarketingGrossProfitRate; }
             else if (dept === '数字营销部/国际') { prevSales = prevD.digitalMarketingSales * 0.4; prevRate = prevD.digitalMarketingGrossProfitRate; }
             
             prevGP = prevSales * (prevRate / 100);
          }
      }

      const mom = index > 0 && prevGP > 0 ? ((currentGP - prevGP) / prevGP) * 100 : 0;
      const yoy = lastYearGP > 0 ? ((currentGP - lastYearGP) / lastYearGP) * 100 : 0;

      return {
        month: month,
        currentGP: Number((currentGP / 10000).toFixed(0)), // Unit: Wan
        lastYearGP: Number((lastYearGP / 10000).toFixed(0)), // Unit: Wan
        gpRate: Number(gpRate.toFixed(1)),
        mom: Number(mom.toFixed(1)),
        yoy: Number(yoy.toFixed(1)),
        momChart: index === 0 ? null : Number(mom.toFixed(1))
      };
  }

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
      <div className="flex flex-wrap justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-2">
        <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            毛利分析 (同比&环比)
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">单位：万元 / 百分比</span>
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
                 label={{ value: '毛利额', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
               />
               <YAxis 
                 yAxisId="right" 
                 orientation="right" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 unit="%"
                 label={{ value: '比率', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
               />
               <Tooltip 
                 formatter={(value: any, name: string) => {
                     if (name.includes('率')) return [`${value}%`, name];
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
               
               {/* Last Year Bar: Light Purple */}
               <Bar yAxisId="left" dataKey="lastYearGP" name="2024年毛利" fill="#d8b4fe" barSize={20} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="lastYearGP" position="top" fill="#9ca3af" fontSize={10} />
               </Bar>
               
               {/* Current Year Bar: Dark Purple */}
               <Bar yAxisId="left" dataKey="currentGP" name="2025年毛利" fill="#a855f7" barSize={20} radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="currentGP" position="top" fill="#a855f7" fontSize={10} fontWeight="bold" />
               </Bar>
               
               {/* GP Rate Line: Red */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="gpRate" 
                 name="毛利率" 
                 stroke="#ef4444" 
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines['毛利率']}
               >
                 <LabelList dataKey="gpRate" position="top" offset={10} fill="#ef4444" fontSize={10} formatter={(val: number) => `${val}%`} />
               </Line>

               {/* YoY Line: Amber */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="yoy" 
                 name="毛利同比增长率" 
                 stroke="#f59e0b" 
                 strokeWidth={2} 
                 dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines['毛利同比增长率']}
               >
               </Line>
               
               {/* MoM Line: Emerald */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="momChart" 
                 name="毛利环比增长率" 
                 stroke="#10b981" 
                 strokeWidth={2} 
                 connectNulls 
                 dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines['毛利环比增长率']}
               >
               </Line>
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default GrossProfitAnalysis;
