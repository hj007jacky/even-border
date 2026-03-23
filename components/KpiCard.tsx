
import React from 'react';
import type { Kpi } from '../types';

const KpiCard: React.FC<Kpi> = ({ title, value, change, icon }) => {
    const isPositive = change.startsWith('+');
    const isNegative = change.startsWith('-');
    const changeColor = isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : 'text-gray-500 dark:text-gray-400';

    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-md flex items-start justify-between">
            <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
                <p className={`text-xs mt-2 ${changeColor}`}>{change}</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-full">
                {icon}
            </div>
        </div>
    );
};

export default KpiCard;