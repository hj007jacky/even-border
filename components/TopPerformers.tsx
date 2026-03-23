
import React from 'react';
import type { Performer } from '../types';

interface TopPerformersProps {
    data: Performer[];
}

const ArrowUpIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M10 17a.75.75 0 0 1-.75-.75V5.612L5.03 9.77a.75.75 0 0 1-1.06-1.06l5.25-5.25a.75.75 0 0 1 1.06 0l5.25 5.25a.75.75 0 1 1-1.06 1.06L10.75 5.612V16.25a.75.75 0 0 1-.75.75Z" clipRule="evenodd" />
    </svg>
);

const ArrowDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v10.638l3.97-4.158a.75.75 0 1 1 1.06 1.06l-5.25 5.25a.75.75 0 0 1-1.06 0l-5.25-5.25a.75.75 0 1 1 1.06-1.06l3.97 4.158V3.75A.75.75 0 0 1 10 3Z" clipRule="evenodd" />
    </svg>
);

const TopPerformers: React.FC<TopPerformersProps> = ({ data }) => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md lg:col-span-1 md:col-span-2">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Top 销售人员</h2>
            <ul className="space-y-4">
                {data.map((performer, index) => (
                    <li key={index} className="flex items-center space-x-4">
                        <img className="w-10 h-10 rounded-full" src={performer.avatar} alt={performer.name} />
                        <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white">{performer.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{performer.sales}</p>
                        </div>
                        <div className={`flex items-center text-sm font-semibold ${performer.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {performer.change >= 0 ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
                            <span>{Math.abs(performer.change)}%</span>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TopPerformers;
