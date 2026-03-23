import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { DetailedPerformanceData } from '../types';

interface CustomerProportionChartProps {
    data: DetailedPerformanceData[];
}

const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff', '#9ca3af'];

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const { name, value } = payload[0].payload; // Access payload from the Pie's data object
        const percent = payload[0].percent;
        const formattedValue = new Intl.NumberFormat().format(value);
        const formattedPercent = (percent * 100).toFixed(2);
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
                <p className="font-bold text-gray-800 dark:text-gray-200">{name}</p>
                <p className="text-gray-600 dark:text-gray-300">数值: {formattedValue}</p>
                <p className="text-gray-600 dark:text-gray-300">占比: {formattedPercent}%</p>
            </div>
        );
    }
    return null;
};

const CustomerProportionChart: React.FC<CustomerProportionChartProps> = ({ data }) => {
    const [metric, setMetric] = useState<'salesAmount' | 'salesQuantity'>('salesAmount');

    const chartData = useMemo(() => {
        const key = metric === 'salesAmount' ? 'fullYearActualCompletion' : 'fullYearSalesQuantity';
        
        if (!data || data.length === 0) {
            return [];
        }

        const sortedData = [...data].sort((a, b) => b[key] - a[key]);

        const topN = 6;
        const topData = sortedData.slice(0, topN).map(item => ({
            name: item.customerName.length > 10 ? `${item.customerName.substring(0, 10)}...` : item.customerName,
            value: item[key]
        }));
        
        const otherValue = sortedData.slice(topN).reduce((acc, curr) => acc + curr[key], 0);

        if (otherValue > 0) {
            return [...topData, { name: '其他', value: otherValue }];
        }
        return topData;

    }, [data, metric]);

    return (
        <div className="h-full flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">客户占比分析</h2>
                <div className="flex rounded-md shadow-sm" role="group">
                    <button
                        type="button"
                        onClick={() => setMetric('salesAmount')}
                        className={`px-3 py-1 text-xs font-medium rounded-l-lg border transition-colors ${
                            metric === 'salesAmount'
                                ? 'bg-primary-500 text-white border-primary-500 z-10'
                                : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                        }`}
                    >
                        按销售额
                    </button>
                    <button
                        type="button"
                        onClick={() => setMetric('salesQuantity')}
                        className={`px-3 py-1 text-xs font-medium rounded-r-lg border-t border-b border-r transition-colors ${
                            metric === 'salesQuantity'
                                ? 'bg-primary-500 text-white border-primary-500 z-10'
                                : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                        }`}
                    >
                        按销售数量
                    </button>
                </div>
            </div>
            <div className="flex-grow w-full h-[300px]">
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconSize={10} wrapperStyle={{fontSize: "12px", paddingTop: "10px", paddingBottom: "10px"}}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default CustomerProportionChart;
