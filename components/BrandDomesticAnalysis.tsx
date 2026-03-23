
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

interface BrandDomesticAnalysisProps {
  rawData: FinancialReportData[];
}

const BrandDomesticAnalysis: React.FC<BrandDomesticAnalysisProps> = ({ rawData }) => {
  const [metricType, setMetricType] = useState<'sales' | 'profit'>('sales');
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '品牌销售占比': true,
    '国产销售占比': true,
    '品牌毛利率': true,
    '国产毛利率': true,
  });

  // Pseudo-random helper for consistent simulation
  const getFactor = (seed: number, min: number, max: number) => {
      const x = Math.sin(seed) * 10000;
      const r = x - Math.floor(x);
      return min + r * (max - min);
  };

  const processedData = useMemo(() => {
    return rawData.map((d, index) => {
      const totalSales = d.salesAmount;
      
      // Simulate Split: Brand ~46%, Domestic ~54%
      // Add slight variation per month
      const brandShareFactor = getFactor(index, 0.44, 0.48);
      
      const brandSales = totalSales * brandShareFactor;
      const domesticSales = totalSales - brandSales; // Ensure total matches

      // Calculate Sales Share
      const brandSalesShare = (brandSales / totalSales) * 100;
      const domesticSalesShare = (domesticSales / totalSales) * 100;

      // Simulate GP Rates: Brand ~29%, Domestic ~50%
      const brandGpRate = getFactor(index + 50, 0.28, 0.30) * 100;
      const domesticGpRate = getFactor(index + 100, 0.48, 0.52) * 100;

      const brandGP = brandSales * (brandGpRate / 100);
      const domesticGP = domesticSales * (domesticGpRate / 100);

      return {
        month: d.month,
        // Data for Sales Mode
        brandSalesDisplay: Number((brandSales / 10000).toFixed(0)),
        domesticSalesDisplay: Number((domesticSales / 10000).toFixed(0)),
        brandSalesShare: Number(brandSalesShare.toFixed(1)),
        domesticSalesShare: Number(domesticSalesShare.toFixed(1)),
        
        // Data for Profit Mode
        brandGPDisplay: Number((brandGP / 10000).toFixed(0)),
        domesticGPDisplay: Number((domesticGP / 10000).toFixed(0)),
        brandGpRate: Number(brandGpRate.toFixed(1)),
        domesticGpRate: Number(domesticGpRate.toFixed(1)),
      };
    });
  }, [rawData]);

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
            品牌 & 国产 分析
            </h2>
             <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {metricType === 'sales' ? '展示：销售额 (柱状) & 销售占比 (折线)' : '展示：毛利额 (柱状) & 毛利率 (折线)'}
             </span>
        </div>
        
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
                 domain={[0, 100]}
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
                 dataKey={metricType === 'sales' ? 'brandSalesDisplay' : 'brandGPDisplay'} 
                 name={metricType === 'sales' ? '品牌销售额' : '品牌毛利'} 
                 fill="#a78bfa" // Light Purple
                 barSize={30} 
                 radius={[4, 4, 0, 0]}
               >
                  <LabelList 
                    dataKey={metricType === 'sales' ? 'brandSalesDisplay' : 'brandGPDisplay'} 
                    position="top" 
                    fill="#a78bfa" 
                    fontSize={10} 
                  />
               </Bar>
               <Bar 
                 yAxisId="left" 
                 dataKey={metricType === 'sales' ? 'domesticSalesDisplay' : 'domesticGPDisplay'} 
                 name={metricType === 'sales' ? '国产销售额' : '国产毛利'} 
                 fill="#fca5a5" // Light Red/Pink
                 barSize={30} 
                 radius={[4, 4, 0, 0]}
               >
                  <LabelList 
                    dataKey={metricType === 'sales' ? 'domesticSalesDisplay' : 'domesticGPDisplay'} 
                    position="top" 
                    fill="#fca5a5" 
                    fontSize={10} 
                  />
               </Bar>
               
               {/* --- Lines --- */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey={metricType === 'sales' ? 'brandSalesShare' : 'brandGpRate'} 
                 name={metricType === 'sales' ? '品牌销售占比' : '品牌毛利率'} 
                 stroke="#7c3aed" // Dark Purple
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#7c3aed', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }}
                 hide={!visibleLines[metricType === 'sales' ? '品牌销售占比' : '品牌毛利率']}
               >
                 <LabelList 
                    dataKey={metricType === 'sales' ? 'brandSalesShare' : 'brandGpRate'} 
                    position="bottom" // Position below to avoid overlap with domestic line often
                    offset={10} 
                    fill="#7c3aed" 
                    fontSize={10} 
                    formatter={(val: number) => `${val}%`} 
                 />
               </Line>
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey={metricType === 'sales' ? 'domesticSalesShare' : 'domesticGpRate'} 
                 name={metricType === 'sales' ? '国产销售占比' : '国产毛利率'} 
                 stroke="#ef4444" // Red
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines[metricType === 'sales' ? '国产销售占比' : '国产毛利率']}
               >
                 <LabelList 
                    dataKey={metricType === 'sales' ? 'domesticSalesShare' : 'domesticGpRate'} 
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

export default BrandDomesticAnalysis;
