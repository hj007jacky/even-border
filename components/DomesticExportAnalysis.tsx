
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

interface DomesticExportAnalysisProps {
  rawData: FinancialReportData[];
}

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const DomesticExportAnalysis: React.FC<DomesticExportAnalysisProps> = ({ rawData }) => {
  const [metricType, setMetricType] = useState<'sales' | 'profit'>('sales');
  const [exportScope, setExportScope] = useState<'all' | 'usa' | 'ex_usa'>('all');
  
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '内销占比': true,
    '出口占比': true,
    '内销毛利率': true,
    '出口毛利率': true,
  });

  const exportOptions = [
      { label: '全部出口', value: 'all' },
      { label: '美国', value: 'usa' },
      { label: '剔除美国', value: 'ex_usa' },
  ];

  // Pseudo-random helper
  const getFactor = (seed: number, min: number, max: number) => {
      const x = Math.sin(seed) * 10000;
      const r = x - Math.floor(x);
      return min + r * (max - min);
  };

  const processedData = useMemo(() => {
    return rawData.map((d, index) => {
      const totalSales = d.salesAmount;
      
      // 1. Simulate Domestic vs Total Export Split
      // Image says Domestic ~95%, Export ~5%
      const domesticShareBase = 0.95; 
      const domesticFactor = getFactor(index, domesticShareBase - 0.01, domesticShareBase + 0.01);
      
      const domesticSales = totalSales * domesticFactor;
      const totalExportSales = totalSales - domesticSales;

      // 2. Simulate Export Breakdown (USA vs Ex-USA)
      // Image: USA Sales 39W vs Total Export 501W => ~7.8%
      const usaRatio = 0.078;
      
      let selectedExportSales = 0;
      if (exportScope === 'all') {
          selectedExportSales = totalExportSales;
      } else if (exportScope === 'usa') {
          selectedExportSales = totalExportSales * getFactor(index + 200, usaRatio - 0.02, usaRatio + 0.02);
      } else if (exportScope === 'ex_usa') {
          selectedExportSales = totalExportSales * (1 - (getFactor(index + 200, usaRatio - 0.02, usaRatio + 0.02)));
      }

      // 3. Calculate Shares (Sales View)
      // Note: Comparing Domestic vs Selected Export Scope. 
      // Shares should probably sum to 100% relative to (Domestic + Selected Export) or just raw share of Global Total?
      // Usually "Share" implies share of the displayed total. Let's use share of (Domestic + Selected Export).
      const comparisonTotal = domesticSales + selectedExportSales;
      const domesticSalesShare = (domesticSales / comparisonTotal) * 100;
      const exportSalesShare = (selectedExportSales / comparisonTotal) * 100;

      // 4. Simulate GP Rates
      // Domestic GP Rate ~ 40%
      const domesticGpRate = getFactor(index + 50, 0.39, 0.41) * 100;
      
      // Export GP Rates based on scope
      // All: ~47%, USA: ~11%, Ex-USA: ~50%
      let exportGpRate = 0;
      if (exportScope === 'all') {
          exportGpRate = getFactor(index + 100, 0.46, 0.48) * 100;
      } else if (exportScope === 'usa') {
          exportGpRate = getFactor(index + 100, 0.10, 0.12) * 100;
      } else if (exportScope === 'ex_usa') {
          exportGpRate = getFactor(index + 100, 0.49, 0.51) * 100;
      }

      const domesticGP = domesticSales * (domesticGpRate / 100);
      const exportGP = selectedExportSales * (exportGpRate / 100);

      return {
        month: d.month,
        // Sales View
        domesticSalesDisplay: Number((domesticSales / 10000).toFixed(0)),
        exportSalesDisplay: Number((selectedExportSales / 10000).toFixed(0)), // Can be small
        domesticSalesShare: Number(domesticSalesShare.toFixed(1)),
        exportSalesShare: Number(exportSalesShare.toFixed(1)),
        
        // Profit View
        domesticGPDisplay: Number((domesticGP / 10000).toFixed(0)),
        exportGPDisplay: Number((exportGP / 10000).toFixed(2)), // USA GP might be very small, use 2 decimals
        domesticGpRate: Number(domesticGpRate.toFixed(1)),
        exportGpRate: Number(exportGpRate.toFixed(1)),
      };
    });
  }, [rawData, exportScope]);

  const handleLegendClick = (e: any) => {
    const { value } = e;
    // Map legend names to keys in visibleLines if needed, or just use value directly
    // The Legend names match the keys in visibleLines state
    if (visibleLines.hasOwnProperty(value)) {
      setVisibleLines(prev => ({
        ...prev,
        [value]: !prev[value]
      }));
    }
  };

  const currentExportLabel = exportOptions.find(o => o.value === exportScope)?.label || '出口';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-wrap justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            内销 & 出口 分析
            </h2>
             <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {metricType === 'sales' ? '展示：销售额 (柱状) & 销售占比 (折线)' : '展示：毛利额 (柱状) & 毛利率 (折线)'}
             </span>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
            {/* Export Scope Filter */}
            <div className="relative">
                <select
                    value={exportScope}
                    onChange={(e) => setExportScope(e.target.value as any)}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-2 pl-3 pr-8 text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                >
                    {exportOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>

            {/* Metric Toggle */}
            <div className="flex rounded-md shadow-sm" role="group">
                <button
                    type="button"
                    onClick={() => setMetricType('sales')}
                    className={`px-4 py-2 text-sm font-medium rounded-l-lg border transition-colors ${
                        metricType === 'sales'
                            ? 'bg-primary-600 text-white border-primary-600 z-10'
                            : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                >
                    销售额
                </button>
                <button
                    type="button"
                    onClick={() => setMetricType('profit')}
                    className={`px-4 py-2 text-sm font-medium rounded-r-lg border-t border-b border-r transition-colors ${
                        metricType === 'profit'
                            ? 'bg-primary-600 text-white border-primary-600 z-10'
                            : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                >
                    毛利
                </button>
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
                 label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 40 }} 
               />
               <YAxis 
                 yAxisId="right" 
                 orientation="right" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 unit="%"
                 domain={metricType === 'sales' ? [0, 100] : ['auto', 'auto']}
                 label={{ value: '百分比', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
               />
               <Tooltip 
                 formatter={(value: any, name: string) => {
                     if (name.includes('率') || name.includes('占比')) return [`${value}%`, name];
                     return [`${value} 万`, name];
                 }}
                 contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                 labelStyle={{ color: '#374151', fontWeight: 'bold' }}
               />
               <Legend 
                 verticalAlign="top" 
                 height={36} 
                 wrapperStyle={{ cursor: 'pointer' }}
                 onClick={handleLegendClick}
               />
               
               {/* --- Bars --- */}
               <Bar 
                 yAxisId="left" 
                 dataKey={metricType === 'sales' ? 'domesticSalesDisplay' : 'domesticGPDisplay'} 
                 name={metricType === 'sales' ? '内销金额' : '内销毛利'} 
                 fill="#a5b4fc" // Indigo-300
                 barSize={30} 
                 radius={[4, 4, 0, 0]}
               >
                  <LabelList 
                    dataKey={metricType === 'sales' ? 'domesticSalesDisplay' : 'domesticGPDisplay'} 
                    position="top" 
                    fill="#a5b4fc" 
                    fontSize={10} 
                  />
               </Bar>
               <Bar 
                 yAxisId="left" 
                 dataKey={metricType === 'sales' ? 'exportSalesDisplay' : 'exportGPDisplay'} 
                 name={metricType === 'sales' ? `${currentExportLabel}金额` : `${currentExportLabel}毛利`} 
                 fill="#fca5a5" // Red-300
                 barSize={30} 
                 radius={[4, 4, 0, 0]}
               >
                  <LabelList 
                    dataKey={metricType === 'sales' ? 'exportSalesDisplay' : 'exportGPDisplay'} 
                    position="top" 
                    fill="#fca5a5" 
                    fontSize={10} 
                  />
               </Bar>
               
               {/* --- Lines --- */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey={metricType === 'sales' ? 'domesticSalesShare' : 'domesticGpRate'} 
                 name={metricType === 'sales' ? '内销占比' : '内销毛利率'} 
                 stroke="#6366f1" // Indigo-500
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines[metricType === 'sales' ? '内销占比' : '内销毛利率']}
               >
                 <LabelList 
                    dataKey={metricType === 'sales' ? 'domesticSalesShare' : 'domesticGpRate'} 
                    position="bottom" 
                    offset={10} 
                    fill="#6366f1" 
                    fontSize={10} 
                    formatter={(val: number) => `${val}%`} 
                 />
               </Line>
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey={metricType === 'sales' ? 'exportSalesShare' : 'exportGpRate'} 
                 name={metricType === 'sales' ? '出口占比' : '出口毛利率'} 
                 stroke="#ef4444" // Red-500
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines[metricType === 'sales' ? '出口占比' : '出口毛利率']}
               >
                 <LabelList 
                    dataKey={metricType === 'sales' ? 'exportSalesShare' : 'exportGpRate'} 
                    position="top" 
                    offset={10} 
                    fill="#ef4444" 
                    fontSize={10} 
                    formatter={(val: number) => `${val}%`} 
                 />
               </Line>
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DomesticExportAnalysis;
