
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

interface SalesOrderData {
  month: string;
  value2025: number;
  value2024: number;
}

const rawData: SalesOrderData[] = [
  { month: '1月', value2025: 1176, value2024: 882 },
  { month: '2月', value2025: 999, value2024: 441 },
  { month: '3月', value2025: 1392, value2024: 1078 },
  { month: '4月', value2025: 1019, value2024: 1118 },
  { month: '5月', value2025: 1405, value2024: 793 },
  { month: '6月', value2025: 1034, value2024: 889 },
  { month: '7月', value2025: 1177, value2024: 1007 },
  { month: '8月', value2025: 972, value2024: 830 },
  { month: '9月', value2025: 1594, value2024: 882 },
];

interface TableRowData {
  department: string;
  total2025: number;
  total2024: number;
  transfer2025: number;
  transfer2024: number;
}

const tableData: TableRowData[] = [
  { department: '大客户销售部', total2025: 8751, total2024: 6164, transfer2025: 1109, transfer2024: 1178 },
  { department: '业务开发部', total2025: 1299, total2024: 1194, transfer2025: 10, transfer2024: 7 },
  { department: '数字国内部', total2025: 512, total2024: 440, transfer2025: 0, transfer2024: 0 },
  { department: '数字国际部', total2025: 205, total2024: 123, transfer2025: 0, transfer2024: 0 },
];

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const NewSalesOrderAnalysis: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<'总订单' | '转移订单' | '剔除转移后'>('总订单');
  const [selectedDepartment, setSelectedDepartment] = useState('全部');

  const departments = ['全部', '大客户销售部', '业务开发部', '数字国内部', '数字国际部'];
  const metrics = ['总订单', '转移订单', '剔除转移后'];

  const chartData = useMemo(() => {
    // 1. Calculate Target Totals based on selection
    let targetTotal2025 = 0;
    let targetTotal2024 = 0;

    const relevantRows = selectedDepartment === '全部' 
        ? tableData 
        : tableData.filter(row => row.department === selectedDepartment);

    relevantRows.forEach(row => {
        if (selectedMetric === '总订单') {
            targetTotal2025 += row.total2025;
            targetTotal2024 += row.total2024;
        } else if (selectedMetric === '转移订单') {
            targetTotal2025 += row.transfer2025;
            targetTotal2024 += row.transfer2024;
        } else if (selectedMetric === '剔除转移后') {
            targetTotal2025 += (row.total2025 - row.transfer2025);
            targetTotal2024 += (row.total2024 - row.transfer2024);
        }
    });

    // 2. Calculate Scaling Factors against rawData (which represents the 'All' + 'Total Orders' distribution)
    // We assume the monthly distribution shape is roughly consistent across departments/metrics for simulation purposes
    const rawTotal2025 = rawData.reduce((acc, cur) => acc + cur.value2025, 0);
    const rawTotal2024 = rawData.reduce((acc, cur) => acc + cur.value2024, 0);

    const factor2025 = rawTotal2025 > 0 ? targetTotal2025 / rawTotal2025 : 0;
    const factor2024 = rawTotal2024 > 0 ? targetTotal2024 / rawTotal2024 : 0;

    // 3. Process Data
    const processed = rawData.map(d => {
      const val2025 = d.value2025 * factor2025;
      const val2024 = d.value2024 * factor2024;
      
      const growthRate = val2024 > 0 ? ((val2025 - val2024) / val2024) * 100 : 0;
      
      return {
        name: d.month,
        value2025: Number(val2025.toFixed(0)),
        value2024: Number(val2024.toFixed(0)),
        growthRate: Number(growthRate.toFixed(0)),
        isTotal: false,
      };
    });

    // 4. Append Total Column
    const totalGrowthRate = targetTotal2024 > 0 ? ((targetTotal2025 - targetTotal2024) / targetTotal2024) * 100 : 0;
    
    processed.push({
      name: '合计',
      value2025: Number(targetTotal2025.toFixed(0)),
      value2024: Number(targetTotal2024.toFixed(0)),
      growthRate: Number(totalGrowthRate.toFixed(0)),
      isTotal: true,
    });

    return processed;
  }, [selectedMetric, selectedDepartment]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <div className="w-full">
        {/* Header & Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4 gap-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                新增销售订单比较
            </h2>

            <div className="flex flex-wrap items-center gap-3">
                {/* Metric Filter */}
                <div className="flex rounded-md shadow-sm" role="group">
                    {metrics.map((m, index) => {
                        const isFirst = index === 0;
                        const isLast = index === metrics.length - 1;
                        const isSelected = selectedMetric === m;
                        
                        let className = `px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors focus:z-10 focus:ring-2 focus:ring-blue-500 `;
                        
                        if (isFirst) className += 'rounded-l-lg ';
                        if (isLast) className += 'rounded-r-lg ';
                        if (!isFirst) className += 'border-l-0 '; // prevent double borders

                        if (isSelected) {
                            className += 'bg-blue-600 text-white border-blue-600 z-10';
                        } else {
                            className += 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600';
                        }

                        return (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setSelectedMetric(m as any)}
                                className={className}
                            >
                                {m}
                            </button>
                        );
                    })}
                </div>

                {/* Department Filter */}
                <div className="relative">
                    <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1.5 pl-3 pr-8 text-xs sm:text-sm leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    >
                        {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                    <ChevronDownIcon className="w-4 h-4 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                </div>
            </div>
        </div>

        {/* Chart Section */}
        <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
                 <span className="text-sm text-gray-500 dark:text-gray-400">
                    当前展示: {selectedDepartment} - {selectedMetric}
                 </span>
            </div>
            <div className="h-[350px] w-full">
                <ResponsiveContainer>
                    <ComposedChart data={chartData} margin={{ top: 20, right: 0, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                    <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#6b7280', fontSize: 12 }} 
                        axisLine={{ stroke: '#e5e7eb' }} 
                        tickLine={false} 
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
                        label={{ value: '增长率', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 12, dy: -10 }}
                    />
                    <Tooltip 
                        formatter={(value: any, name: string) => {
                            if (name === '增长率') return [`${value}%`, name];
                            return [`${value} 万`, name];
                        }}
                        contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                    />
                    <Legend verticalAlign="top" height={36}/>
                    
                    {/* 2025 Bar - Peach/Orange */}
                    <Bar yAxisId="left" dataKey="value2025" name="2025年" fill="#fdba74" barSize={25} radius={[4, 4, 0, 0]}>
                        <LabelList dataKey="value2025" position="top" fill="#f97316" fontSize={10} fontWeight="bold" />
                    </Bar>
                    
                    {/* 2024 Bar - Green */}
                    <Bar yAxisId="left" dataKey="value2024" name="2024年" fill="#86efac" barSize={25} radius={[4, 4, 0, 0]}>
                        <LabelList dataKey="value2024" position="top" fill="#16a34a" fontSize={10} />
                    </Bar>
                    
                    {/* Growth Rate Line - Blue */}
                    <Line 
                        yAxisId="right" 
                        type="monotone" 
                        dataKey="growthRate" 
                        name="增长率" 
                        stroke="#3b82f6" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6 }}
                    >
                        <LabelList dataKey="growthRate" position="top" offset={10} fill="#3b82f6" fontSize={10} formatter={(val: number) => `${val}%`} />
                    </Line>
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

export default NewSalesOrderAnalysis;
