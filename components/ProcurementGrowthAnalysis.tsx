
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

// Supplier Data Interface
interface SupplierData {
  name: string;
  currentAmount: number; // 2025
  lastYearAmount: number; // 2024
}

// Data extracted from the provided image
const rawSupplierData: SupplierData[] = [
  // --- Growing Suppliers ---
  { name: '上海欧辉五金有限公司', currentAmount: 324, lastYearAmount: 116 },
  { name: '卡塔罗精密部件（苏州）有限公司', currentAmount: 187, lastYearAmount: 0 },
  { name: '欧葛兰（上海）电气产品贸易有限公司', currentAmount: 948, lastYearAmount: 765 },
  { name: '深圳市成智科技有限公司', currentAmount: 246, lastYearAmount: 78 },
  { name: '苏州义寻精密零部件有限公司', currentAmount: 505, lastYearAmount: 382 },
  { name: '苏州正诚精密五金制品有限公司', currentAmount: 162, lastYearAmount: 40 },
  { name: '苏州天拓弹簧有限公司', currentAmount: 132, lastYearAmount: 23 },
  { name: '益升华金（宁波）有限公司', currentAmount: 302, lastYearAmount: 226 },
  { name: '上海策集精密五金制造有限公司', currentAmount: 70, lastYearAmount: 3 },
  { name: '浙江象鑫拉手有限公司', currentAmount: 64, lastYearAmount: 0 },
  { name: '深圳市中金科五金制造有限公司', currentAmount: 52, lastYearAmount: 0 },
  { name: '天甲工业技术（山东）有限公司', currentAmount: 29, lastYearAmount: 3 },
  { name: '浙江东明不锈钢制品股份有限公司上海分公司', currentAmount: 86, lastYearAmount: 62 },
  { name: '嘉兴华迎科技有限公司', currentAmount: 24, lastYearAmount: 0 },
  { name: '弱鼎塑胶模具（深圳）有限公司', currentAmount: 47, lastYearAmount: 23 },
  { name: '泛微精密科技（苏州）有限公司', currentAmount: 23, lastYearAmount: 0 },
  { name: '世嘉智尼五金配件（上海）有限公司', currentAmount: 77, lastYearAmount: 54 },
  { name: '东莞市鑫亚帆五金机电有限公司', currentAmount: 21, lastYearAmount: 0 },
  { name: '深圳市耀达精密五金有限公司', currentAmount: 19, lastYearAmount: 0 },
  { name: '上海豪讯贸易发展有限公司', currentAmount: 39, lastYearAmount: 22 },

  // --- Declining Suppliers ---
  { name: '索斯科锁定系统（上海）有限公司', currentAmount: 1164, lastYearAmount: 1254 },
  { name: '上海华翼盛精密机械制造有限公司', currentAmount: 78, lastYearAmount: 142 },
  { name: '苏州义联精密五金有限公司', currentAmount: 40, lastYearAmount: 100 },
  { name: '上海迎照电子科技有限公司', currentAmount: 0, lastYearAmount: 21 },
  { name: '伊莉莎冈特贸易（上海）有限公司', currentAmount: 284, lastYearAmount: 303 },
  { name: '米思米（中国）精密机械贸易有限公司', currentAmount: 83, lastYearAmount: 100 },
  { name: '斯科智能五金（绍兴）有限公司', currentAmount: 0, lastYearAmount: 12 },
  { name: '上海渝展五金有限公司', currentAmount: 24, lastYearAmount: 35 },
  { name: '东莞市辉越新智能科技有限公司', currentAmount: 0, lastYearAmount: 11 },
  { name: 'RAF ELECTRONIC HARDWARE', currentAmount: 20, lastYearAmount: 30 },
  { name: '上海东层金属制品有限公司', currentAmount: 1, lastYearAmount: 9 },
  { name: '上海上销标准件有限公司', currentAmount: 1, lastYearAmount: 9 },
  { name: 'J. Lanfranco & Cie', currentAmount: 13, lastYearAmount: 21 },
  { name: '奥卡姆（苏州）科技有限公司', currentAmount: 11, lastYearAmount: 18 },
  { name: '广东史特牢紧扣系统有限公司', currentAmount: 13, lastYearAmount: 20 },
  { name: '苏州市森博精密电子厂', currentAmount: 3, lastYearAmount: 9 },
  { name: '博尔豪夫（中国）紧固件有限公司', currentAmount: 8, lastYearAmount: 13 },
  { name: '伍尔特（上海）工业紧固件有限公司', currentAmount: 4, lastYearAmount: 8 },
  { name: '上海景延科技有限公司', currentAmount: 7, lastYearAmount: 11 },
  { name: '得捷电子（上海）有限公司', currentAmount: 1, lastYearAmount: 6 },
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
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm z-50">
                <p className="label font-bold text-gray-800 dark:text-gray-200 mb-1">{label}</p>
                {payload.map((pld: any) => (
                    <p key={pld.name} style={{ color: pld.color }} className="flex justify-between gap-4">
                        <span>{pld.name}:</span>
                        <span className="font-semibold">
                            {pld.name.includes('率') ? `${pld.value}%` : `${pld.value} 万`}
                        </span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const ProcurementGrowthAnalysis: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'growth' | 'decline'>('growth');
  
  const [sortKey, setSortKey] = useState<'growthRate' | 'currentVal'>('growthRate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const [visibleLines, setVisibleLines] = useState<{ [key: string]: boolean }>({
    '增长率': true,
  });

  const processedData = useMemo(() => {
    // 1. Calculate Metrics
    const calculated = rawSupplierData.map(d => {
      const growthAmt = d.currentAmount - d.lastYearAmount;
      const growthRate = d.lastYearAmount > 0 ? (growthAmt / d.lastYearAmount) * 100 : (d.currentAmount > 0 ? 100 : 0);
      
      return {
        ...d,
        growthAmt,
        growthRate: Number(growthRate.toFixed(1)),
      };
    });

    // 2. Filter based on activeTab
    const filtered = calculated.filter(d => {
        if (activeTab === 'growth') {
            return d.currentAmount >= d.lastYearAmount;
        } else {
            return d.currentAmount < d.lastYearAmount;
        }
    });

    // 3. Sort based on State
    const sorted = [...filtered].sort((a, b) => {
      let valA, valB;

      if (sortKey === 'growthRate') {
          // Sort by Growth Rate (%)
          valA = a.growthRate;
          valB = b.growthRate;
      } else {
          // Sort by Current Value ($)
          valA = a.currentAmount;
          valB = b.currentAmount;
      }

      if (sortDirection === 'asc') {
        return valA - valB;
      } else {
        return valB - valA;
      }
    });

    return sorted;
  }, [activeTab, sortKey, sortDirection]);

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

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          采购入库 - 按{activeTab === 'growth' ? '增长额' : '下降额'}排序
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
                 dataKey="lastYearAmount" 
                 name="2024年入库" 
                 fill="#fdba74" // Peach
                 barSize={20} 
                 radius={[4, 4, 0, 0]}
               />
               
               {/* Current Year Bar */}
               <Bar 
                 yAxisId="left" 
                 dataKey="currentAmount" 
                 name="2025年入库" 
                 fill="#9ca3af" // Grey
                 barSize={20} 
                 radius={[4, 4, 0, 0]}
               >
                   <LabelList dataKey="currentAmount" position="top" fill="#4b5563" fontSize={10} fontWeight="bold"/>
               </Bar>
               
               {/* Growth Rate Line */}
               <Line 
                 yAxisId="right" 
                 type="monotone" 
                 dataKey="growthRate" 
                 name="增长率" 
                 stroke="#ef4444" // Red
                 strokeWidth={3} 
                 dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                 activeDot={{ r: 6 }} 
                 hide={!visibleLines['增长率']}
               >
                  <LabelList 
                    dataKey="growthRate" 
                    position="top" 
                    offset={10} 
                    fill="#ef4444" 
                    fontSize={10} 
                    formatter={(val: number) => `${val}%`} 
                 />
               </Line>
               
               <Brush 
                  dataKey="name" 
                  height={30} 
                  stroke="#8884d8"
                  startIndex={0}
                  endIndex={9}
                  travellerWidth={10}
               />
            </ComposedChart>
         </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProcurementGrowthAnalysis;
