import React, { useState, useMemo } from 'react';
import { FunnelChart, Funnel, LabelList, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { materialFunnelData } from '../constants';

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0];
        const { name, value } = data.payload; // original data object
        const conversionRate = (data.percent * 100).toFixed(2); // percent from previous stage
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
                <p className="label font-bold text-gray-800 dark:text-gray-200">{name}</p>
                <p className="text-gray-600 dark:text-gray-300">{`物料数量: ${new Intl.NumberFormat().format(value)}`}</p>
                <p className="text-gray-600 dark:text-gray-300">{`相对上一阶段转化率: ${conversionRate}%`}</p>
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

const MaterialFunnel: React.FC = () => {
    const months = Object.keys(materialFunnelData);
    const departments = Object.keys(materialFunnelData[months[0]]);

    const [selectedMonth, setSelectedMonth] = useState(months[2]); // Default to last month
    const [selectedDepartment, setSelectedDepartment] = useState('全部');

    const chartData = useMemo(() => {
        return materialFunnelData[selectedMonth]?.[selectedDepartment] || [];
    }, [selectedMonth, selectedDepartment]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                 <h2 className="text-xl font-semibold text-gray-900 dark:text-white">物料漏斗</h2>
                 <div className="flex items-center space-x-2">
                    <div className="relative">
                        <select 
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 pl-3 pr-8 text-xs leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                            aria-label="Select month for material funnel"
                        >
                            {months.map(month => <option key={month} value={month}>{month}</option>)}
                        </select>
                        <ChevronDownIcon className="w-3 h-3 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    </div>
                    <div className="relative">
                         <select
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                            className="appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md py-1 pl-3 pr-8 text-xs leading-5 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                            aria-label="Select department for material funnel"
                         >
                            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                        </select>
                        <ChevronDownIcon className="w-3 h-3 absolute top-1/2 right-2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    </div>
                 </div>
            </div>
            <div className="flex-grow w-full h-[260px]">
                <ResponsiveContainer>
                    <FunnelChart>
                        <Tooltip content={<CustomTooltip />} />
                        <Funnel
                            dataKey="value"
                            data={chartData}
                            isAnimationActive
                        >
                            <LabelList
                                position="right"
                                fill="#6b7280"
                                stroke="none"
                                dataKey="name"
                                formatter={(value: string) => value}
                                className="dark:fill-gray-300 text-xs"
                            />
                            {chartData.map((entry) => (
                                <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                            ))}
                        </Funnel>
                    </FunnelChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default MaterialFunnel;