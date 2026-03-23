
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
  Brush,
} from 'recharts';

// Customer Data Interface
interface CustomerData {
  name: string;
  salesperson: string;
  currentSales: number; // 2025
  lastYearSales: number; // 2024
  currentGP: number; // 2025
  lastYearGP: number; // 2024
}

// Helper to generate random data for filling
const generateMockCustomers = (count: number, startIdx: number, isGrowth: boolean): CustomerData[] => {
  return Array.from({ length: count }).map((_, i) => {
    const idx = startIdx + i;
    const baseSales = Math.floor(Math.random() * 300) + 50; 
    const changePercent = isGrowth 
        ? Math.random() * 1.0 + 0.1 // 10% to 100% growth
        : -(Math.random() * 0.5 + 0.1); // -10% to -60% decline
    
    const lastYearSales = baseSales;
    const currentSales = Math.floor(baseSales * (1 + changePercent));
    
    // GP Rate around 20-40%
    const lastYearGP = Math.floor(lastYearSales * (0.2 + Math.random() * 0.2));
    
    const gpChangePercent = isGrowth
        ? Math.random() * 0.5 + 0.05 // Growth
        : -(Math.random() * 0.5 + 0.05); // Decline
        
    const currentGP = Math.floor(lastYearGP * (1 + gpChangePercent));

    return {
      name: `Customer ${idx}`,
      salesperson: `Salesperson ${Math.floor(Math.random() * 10) + 1}`,
      currentSales,
      lastYearSales,
      currentGP,
      lastYearGP
    };
  });
};

const rawCustomerData: CustomerData[] = [
  // --- Growth Data from Image ---
  { name: '富加宜电子（南通）有限公司', salesperson: '王维', currentSales: 1291, lastYearSales: 291, currentGP: 450, lastYearGP: 100 },
  { name: '安费诺高速技术（南通）有限公司', salesperson: '王维', currentSales: 786, lastYearSales: 126, currentGP: 275, lastYearGP: 44 },
  { name: '安费诺永亿（海盐）通讯电子有限公司', salesperson: '王维', currentSales: 444, lastYearSales: 0, currentGP: 155, lastYearGP: 0 },
  { name: '南通佳腾精密模具有限公司', salesperson: '王维', currentSales: 410, lastYearSales: 9, currentGP: 143, lastYearGP: 3 },
  { name: '克诺尔车辆设备(苏州)有限公司', salesperson: '王向阳', currentSales: 377, lastYearSales: 225, currentGP: 131, lastYearGP: 78 },
  { name: 'Amphenol TCS Mexico', salesperson: '王维', currentSales: 168, lastYearSales: 33, currentGP: 58, lastYearGP: 11 },
  { name: '无锡布勒机械制造有限公司', salesperson: '顾敏', currentSales: 358, lastYearSales: 223, currentGP: 125, lastYearGP: 78 },
  { name: '江苏新普阿尔斯通牵引系统有限公司', salesperson: '方丽', currentSales: 175, lastYearSales: 57, currentGP: 61, lastYearGP: 20 },
  { name: '斯凯菲尔电子（苏州）有限公司', salesperson: '王维', currentSales: 126, lastYearSales: 31, currentGP: 44, lastYearGP: 10 },
  { name: '瓦锡兰船用设备（苏州）有限公司', salesperson: '方丽', currentSales: 116, lastYearSales: 40, currentGP: 40, lastYearGP: 14 },
  { name: '上海腾飞通讯器材实业有限公司', salesperson: '凌之源', currentSales: 86, lastYearSales: 11, currentGP: 30, lastYearGP: 3 },
  { name: '苏州巴布机电设备有限公司', salesperson: '徐骏', currentSales: 144, lastYearSales: 72, currentGP: 50, lastYearGP: 25 },
  { name: '安费诺-泰姆斯(常州)通讯设备', salesperson: '沈华', currentSales: 117, lastYearSales: 53, currentGP: 40, lastYearGP: 18 },
  { name: '无锡市皓檬自动化科技有限公司', salesperson: '林艳', currentSales: 83, lastYearSales: 23, currentGP: 29, lastYearGP: 8 },
  { name: '上海林苑机械设备有限公司', salesperson: '王维', currentSales: 60, lastYearSales: 2, currentGP: 21, lastYearGP: 0 },
  { name: '康普通讯技术（中国）有限公司', salesperson: '沈华', currentSales: 52, lastYearSales: 0, currentGP: 18, lastYearGP: 0 },
  { name: '好润精密模具(江苏)有限公司', salesperson: '王维', currentSales: 71, lastYearSales: 19, currentGP: 24, lastYearGP: 6 },
  { name: '呼和浩特市实泰自动化有限责任公司', salesperson: '林艳', currentSales: 106, lastYearSales: 54, currentGP: 37, lastYearGP: 18 },
  { name: '上海丘兰得机电有限公司', salesperson: '林艳', currentSales: 47, lastYearSales: 0, currentGP: 16, lastYearGP: 0 },
  { name: '赫比（上海）家用电器产品有限公司', salesperson: '王维', currentSales: 58, lastYearSales: 11, currentGP: 20, lastYearGP: 3 },

  // --- Decline Data from Image ---
  { name: '上海阿尔斯通交通电气有限公司', salesperson: '王维', currentSales: 120, lastYearSales: 414, currentGP: 42, lastYearGP: 145 },
  { name: '上海豪讯贸易发展有限公司', salesperson: '方丽', currentSales: 123, lastYearSales: 327, currentGP: 43, lastYearGP: 114 },
  { name: '立讯电子科技（昆山）有限公司', salesperson: '沈华', currentSales: 239, lastYearSales: 414, currentGP: 83, lastYearGP: 145 },
  { name: 'Curtis Instruments(Puerto Rico)', salesperson: '沈华', currentSales: 14, lastYearSales: 134, currentGP: 5, lastYearGP: 46 },
  { name: '盛美半导体设备(上海)股份有限公司', salesperson: '沈华', currentSales: 89, lastYearSales: 155, currentGP: 31, lastYearGP: 54 },
  { name: '苏州捷玛精密五金科技有限公司', salesperson: '于冬东', currentSales: 18, lastYearSales: 75, currentGP: 6, lastYearGP: 26 },
  { name: '深圳市英泰格电子科技有限公司上海分公司', salesperson: '林艳', currentSales: 0, lastYearSales: 51, currentGP: 0, lastYearGP: 17 },
  { name: 'CURTIS/BALKAN LTD', salesperson: '沈华', currentSales: 34, lastYearSales: 83, currentGP: 11, lastYearGP: 29 },
  { name: '苏州市冯氏智能科技有限公司', salesperson: '方丽', currentSales: 22, lastYearSales: 70, currentGP: 7, lastYearGP: 24 },
  { name: '宜讯汽车装备（上海）有限公司', salesperson: '沈华', currentSales: 36, lastYearSales: 75, currentGP: 12, lastYearGP: 26 },
  { name: '靖江市奥祥交通设备制造有限公司', salesperson: '徐骏', currentSales: 4, lastYearSales: 44, currentGP: 1, lastYearGP: 15 },
  { name: '光荣电子工业（苏州）有限公司', salesperson: '项王亭', currentSales: 12, lastYearSales: 50, currentGP: 4, lastYearGP: 17 },
  { name: 'Electric Beach Wagons LLC', salesperson: '方丽', currentSales: 1, lastYearSales: 35, currentGP: 0, lastYearGP: 12 },
  { name: '无锡派斯克科技有限公司', salesperson: '沈华', currentSales: 8, lastYearSales: 41, currentGP: 3, lastYearGP: 14 },
  { name: '博世汽车部件（苏州）有限公司', salesperson: '项王亭', currentSales: 0, lastYearSales: 32, currentGP: 0, lastYearGP: 11 },
  { name: '科希斯仪器（中国）有限公司', salesperson: '沈华', currentSales: 69, lastYearSales: 98, currentGP: 24, lastYearGP: 34 },
  { name: '爱克发（无锡）影像有限公司', salesperson: '徐骏', currentSales: 2, lastYearSales: 30, currentGP: 0, lastYearGP: 10 },
  { name: '江苏经纬轨道交通设备有限公司', salesperson: '王向阳', currentSales: 55, lastYearSales: 80, currentGP: 19, lastYearGP: 28 },
  { name: '磐研电子科技（上海）有限公司', salesperson: '顾敏', currentSales: 9, lastYearSales: 34, currentGP: 3, lastYearGP: 12 },
  { name: '上海航孟机械科技有限公司', salesperson: '凌之源', currentSales: 2, lastYearSales: 26, currentGP: 0, lastYearGP: 9 },

  // --- Mock Data to fill up ---
  ...generateMockCustomers(10, 100, true),
  ...generateMockCustomers(10, 200, false),
];

const SortAscIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h9.75m4.5-4.5v12m0 0-3.75-3.75M17.25 21 21 17.25" />
  </svg>
);

const SortDescIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h5.25m5.25-.75L17.25 9m0 0L21 12.75M17.25 9v12" />
  </svg>
);

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        // Find the full data object to get Salesperson
        const dataItem = payload[0].payload; 
        
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm z-50">
                <p className="label font-bold text-gray-800 dark:text-gray-200 mb-1">{label}</p>
                <p className="text-gray-500 dark:text-gray-400 mb-2 text-xs">业务员: {dataItem.salesperson}</p>
                {payload.map((pld: any) => (
                    <p key={pld.name} style={{ color: pld.color }} className="flex justify-between gap-4">
                        <span>{pld.name}:</span>
                        <span className="font-semibold">
                            {pld.name.includes('率') ? `${pld.value}%` : pld.value}
                        </span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const CustomerGrowthAnalysis: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'growth' | 'decline'>('growth');
  const [metric, setMetric] = useState<'sales' | 'profit'>('sales');
  
  const [sortKey, setSortKey] = useState<'growthRate' | 'currentVal'>('growthRate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '销售增长率': true,
    '毛利率': true,
    '毛利增长率': true,
  });

  const processedData = useMemo(() => {
    // 1. Calculate Metrics
    const calculated = rawCustomerData.map(d => {
      const salesGrowthAmt = d.currentSales - d.lastYearSales;
      const profitGrowthAmt = d.currentGP - d.lastYearGP;
      
      const salesGrowthRate = d.lastYearSales > 0 ? (salesGrowthAmt / d.lastYearSales) * 100 : (d.currentSales > 0 ? 100 : 0);
      const profitGrowthRate = d.lastYearGP > 0 ? (profitGrowthAmt / d.lastYearGP) * 100 : (d.currentGP > 0 ? 100 : 0);
      
      const currentGpRate = d.currentSales > 0 ? (d.currentGP / d.currentSales) * 100 : 0;

      return {
        ...d,
        salesGrowthAmt,
        profitGrowthAmt,
        salesGrowthRate: Number(salesGrowthRate.toFixed(1)),
        profitGrowthRate: Number(profitGrowthRate.toFixed(1)),
        currentGpRate: Number(currentGpRate.toFixed(1)),
      };
    });

    // 2. Filter based on activeTab and current metric
    const filtered = calculated.filter(d => {
        const valCurrent = metric === 'sales' ? d.currentSales : d.currentGP;
        const valLast = metric === 'sales' ? d.lastYearSales : d.lastYearGP;

        if (activeTab === 'growth') {
            return valCurrent >= valLast;
        } else {
            return valCurrent < valLast;
        }
    });

    // 3. Sort based on State
    const sorted = [...filtered].sort((a, b) => {
      let valA, valB;

      if (sortKey === 'growthRate') {
          // Sort by Growth Rate (%)
          valA = metric === 'sales' ? a.salesGrowthRate : a.profitGrowthRate;
          valB = metric === 'sales' ? b.salesGrowthRate : b.profitGrowthRate;
      } else {
          // Sort by Current Value ($)
          valA = metric === 'sales' ? a.currentSales : a.currentGP;
          valB = metric === 'sales' ? b.currentSales : b.currentGP;
      }

      if (sortDirection === 'asc') {
        return valA - valB;
      } else {
        return valB - valA;
      }
    });

    return sorted;
  }, [activeTab, metric, sortKey, sortDirection]);

  // Handle Tab Switch
  const handleTabChange = (tab: 'growth' | 'decline') => {
    setActiveTab(tab);
    setSortKey('growthRate');
    setSortDirection(tab === 'growth' ? 'desc' : 'asc'); 
  };

  const handleLegendClick = (e: any) => {
    const { value } = e;
    if (visibleLines.hasOwnProperty(value)) {
      setVisibleLines(prev => ({
        ...prev,
        [value]: !prev[value]
      }));
    }
  };

  const barNameCurrent = metric === 'sales' ? '2025年销售额' : '2025年毛利';
  const barNameLast = metric === 'sales' ? '2024年销售额' : '2024年毛利';
  
  const barKeyCurrent = metric === 'sales' ? 'currentSales' : 'currentGP';
  const barKeyLast = metric === 'sales' ? 'lastYearSales' : 'lastYearGP';

  // Colors
  const barColorCurrent = metric === 'sales' ? '#3b82f6' : '#a855f7'; // Blue vs Purple
  const barColorLast = metric === 'sales' ? '#93c5fd' : '#d8b4fe';    // Lighter versions
  
  const line1Name = metric === 'sales' ? '销售增长率' : '毛利率';
  const line1Key = metric === 'sales' ? 'salesGrowthRate' : 'currentGpRate';
  const line1Color = '#f59e0b'; // Amber

  const line2Name = '毛利增长率';
  const line2Key = 'profitGrowthRate';
  const line2Color = '#10b981'; // Emerald

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          重要客户销售变动分析
        </h2>
        
        <div className="flex flex-wrap gap-3 items-center">
            {/* Main Tab: Growth vs Decline Presets */}
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                    onClick={() => handleTabChange('growth')}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all ${
                        activeTab === 'growth'
                            ? 'bg-white dark:bg-gray-600 text-green-600 shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    增长排行
                </button>
                <button
                    onClick={() => handleTabChange('decline')}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all ${
                        activeTab === 'decline'
                            ? 'bg-white dark:bg-gray-600 text-red-600 shadow-sm'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    下降排行
                </button>
            </div>
            
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 hidden sm:block"></div>

            {/* Sorting Controls */}
            <div className="flex items-center gap-2">
                 <select 
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as 'growthRate' | 'currentVal')}
                    className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-2 pr-6 text-xs sm:text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                 >
                     <option value="growthRate">按变化率</option>
                     <option value="currentVal">按数值</option>
                 </select>
                 
                 <button 
                    onClick={() => setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')}
                    className="p-1.5 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300"
                    title={sortDirection === 'asc' ? '升序 (从小到大)' : '降序 (从大到小)'}
                 >
                    {sortDirection === 'asc' ? <SortAscIcon /> : <SortDescIcon />}
                 </button>
            </div>

            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 hidden sm:block"></div>

            {/* Metric Toggle: Sales vs Profit */}
            <div className="flex rounded-md shadow-sm" role="group">
                <button
                    type="button"
                    onClick={() => setMetric('sales')}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-l-lg border transition-colors ${
                        metric === 'sales'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                    }`}
                >
                    销售额
                </button>
                <button
                    type="button"
                    onClick={() => setMetric('profit')}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-r-lg border-t border-b border-r transition-colors ${
                        metric === 'profit'
                            ? 'bg-purple-600 text-white border-purple-600'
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
                 dataKey="name" 
                 tick={{ fill: '#6b7280', fontSize: 10 }} 
                 interval={0}
                 axisLine={{ stroke: '#e5e7eb' }} 
                 tickLine={false} 
                 height={60}
                 tickFormatter={(val) => val.length > 8 ? `${val.substring(0,8)}...` : val}
               />
               <YAxis 
                 yAxisId="left" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 12, dy: 10 }} 
               />
               <YAxis 
                 yAxisId="right" 
                 orientation="right" 
                 tick={{ fill: '#6b7280', fontSize: 12 }} 
                 axisLine={false} 
                 tickLine={false} 
                 unit="%"
                 label={{ value: '百分比', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
               />
               <Tooltip 
                 content={<CustomTooltip />}
               />
               <Legend 
                 verticalAlign="top" 
                 height={36} 
                 onClick={handleLegendClick}
                 wrapperStyle={{ cursor: 'pointer' }}
               />
               
               {/* Last Year Bar */}
               <Bar 
                 yAxisId="left" 
                 dataKey={barKeyLast} 
                 name={barNameLast} 
                 fill={barColorLast} 
                 barSize={20} 
                 radius={[4, 4, 0, 0]}
               />
               
               {/* Current Year Bar */}
               <Bar 
                 yAxisId="left" 
                 dataKey={barKeyCurrent} 
                 name={barNameCurrent} 
                 fill={barColorCurrent} 
                 barSize={20} 
                 radius={[4, 4, 0, 0]}
               >
                   <LabelList dataKey={barKeyCurrent} position="top" fill={barColorCurrent} fontSize={10} fontWeight="bold"/>
               </Bar>
               
               {/* Line 1: Sales Growth Rate OR GP Rate */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey={line1Key} 
                 name={line1Name} 
                 stroke={line1Color} 
                 strokeWidth={3} 
                 dot={{ r: 4, fill: line1Color, strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines[line1Name]}
               >
                  <LabelList 
                    dataKey={line1Key} 
                    position="top" 
                    offset={10} 
                    fill={line1Color} 
                    fontSize={10} 
                    formatter={(val: number) => `${val}%`} 
                 />
               </Line>

               {/* Line 2: GP Growth Rate (Only shown in Profit Mode) */}
               {metric === 'profit' && (
                   <Line 
                     yAxisId="right" 
                     type="monotone" 
                     dataKey={line2Key} 
                     name={line2Name} 
                     stroke={line2Color} 
                     strokeWidth={3} 
                     dot={{ r: 4, fill: line2Color, strokeWidth: 2, stroke: '#fff' }} 
                     activeDot={{ r: 6 }} 
                     hide={!visibleLines[line2Name]}
                   >
                       <LabelList 
                        dataKey={line2Key} 
                        position="top" 
                        offset={25} // Offset slightly more to avoid collision if close
                        fill={line2Color} 
                        fontSize={10} 
                        formatter={(val: number) => `${val}%`} 
                     />
                   </Line>
               )}
               
               <Brush 
                  dataKey="name" 
                  height={30} 
                  stroke="#8884d8"
                  startIndex={0}
                  endIndex={14}
                  travellerWidth={10}
               />
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CustomerGrowthAnalysis;
