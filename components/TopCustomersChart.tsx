import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { DetailedPerformanceData } from '../types';

interface TopCustomersChartProps {
  data: DetailedPerformanceData[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
          <p className="label font-bold text-gray-800 dark:text-gray-200">{`${label}`}</p>
          <p style={{ color: payload[0].color }}>{`全年指标 : ${new Intl.NumberFormat().format(payload[0].value)}`}</p>
          <p style={{ color: payload[1].color }}>{`全年完成 : ${new Intl.NumberFormat().format(payload[1].value)}`}</p>
        </div>
      );
    }
  
    return null;
};

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);


const TopCustomersChart: React.FC<TopCustomersChartProps> = ({ data }) => {
  const departments = ['全部', '大客户部', '业务开发部', '数字营销部'];
  const [selectedDepartment, setSelectedDepartment] = useState('全部');

  const sortedData = useMemo(() => {
    const filteredData = selectedDepartment === '全部'
      ? data
      : data.filter(item => item.department === selectedDepartment);
      
    return [...filteredData]
      .sort((a, b) => b.fullYearActualCompletion - a.fullYearActualCompletion)
      .slice(0, 5); // Get top 5 customers
  }, [data, selectedDepartment]);


  return (
    <>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">大客户业绩（全年）</h2>
            <div className="relative">
            <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 pl-3 pr-8 text-xs leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                aria-label="Select department for top customers"
            >
                {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
            </select>
            <ChevronDownIcon className="w-3 h-3 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            </div>
        </div>
        <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
            <BarChart
            layout="vertical"
            data={sortedData}
            margin={{
                top: 5,
                right: 20,
                left: 20,
                bottom: 5,
            }}
            >
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
            <XAxis type="number" tick={{ fill: '#6b7280' }} fontSize={12} tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)} />
            <YAxis
                type="category"
                dataKey="customerName"
                width={120}
                tick={{ fill: '#6b7280' }}
                fontSize={12}
                tickFormatter={(value) => value.length > 10 ? `${value.substring(0, 10)}...` : value}
            />
            <Tooltip content={<CustomTooltip />}/>
            <Legend />
            <Bar dataKey="fullYearPerformanceTarget" fill="#a5b4fc" name="全年指标" radius={[0, 4, 4, 0]} />
            <Bar dataKey="fullYearActualCompletion" fill="#3b82f6" name="全年完成" radius={[0, 4, 4, 0]} />
            </BarChart>
        </ResponsiveContainer>
        </div>
    </>
  );
};

export default TopCustomersChart;