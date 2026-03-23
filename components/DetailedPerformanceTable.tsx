import React from 'react';
import type { DetailedPerformanceData } from '../types';

interface DetailedPerformanceTableProps {
    data: DetailedPerformanceData[];
}

const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
};

const ComparisonValue: React.FC<{ value: number }> = ({ value }) => {
    const isPositive = value >= 0;
    return (
        <span className={isPositive ? 'text-red-500' : 'text-green-500'}>
            {isPositive ? '+' : '-'} {formatNumber(Math.abs(value))}
        </span>
    );
};

const DetailedPerformanceTable: React.FC<DetailedPerformanceTableProps> = ({ data }) => {
    const headers = [
        { label: '客户编号', rowSpan: 2 },
        { label: '客户名称', rowSpan: 2 },
        { label: '业务员', rowSpan: 2 },
        { label: '当期业绩', colSpan: 5 },
        { label: '去年同期', colSpan: 2 },
        { label: '全年业绩', colSpan: 4 },
        { label: '管理', rowSpan: 2 },
    ];
    const subHeaders = ['订单金额', '业绩指标', '实际完成', '完成率', '业绩占比', '去年完成', '今年对比', '业绩指标', '实际完成', '完成率', '未发货金额'];

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-white uppercase bg-primary-800 dark:bg-primary-700">
                    <tr>
                        {headers.map(header => (
                            <th key={header.label} scope="col" colSpan={header.colSpan} rowSpan={header.rowSpan} className="px-4 py-3 text-center border-x border-primary-700">
                                {header.label}
                            </th>
                        ))}
                    </tr>
                    <tr>
                        {subHeaders.map(subHeader => (
                            <th key={subHeader} scope="col" className="px-4 py-3 text-center font-normal bg-primary-700 dark:bg-primary-600 border-x border-primary-600">
                                {subHeader}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, index) => (
                        <tr key={row.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-4 py-2 text-center text-gray-900 dark:text-white">{index + 1}.</td>
                            <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                {row.customerCode}
                            </td>
                            <td className="px-4 py-2">
                                {row.customerName}
                                {row.customerLevel && <span className="ml-2 text-red-500 text-xs">({row.customerLevel})</span>}
                            </td>
                            <td className="px-4 py-2">{row.salesperson}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.currentOrderAmount)}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.currentPerformanceTarget)}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.currentActualCompletion)}</td>
                            <td className="px-4 py-2 text-right">{row.currentCompletionRate}</td>
                            <td className="px-4 py-2 text-right">{row.currentPerformanceShare}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.lastYearCompletion)}</td>
                            <td className="px-4 py-2 text-right">
                                <ComparisonValue value={row.thisYearComparison} />
                            </td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.fullYearPerformanceTarget)}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.fullYearActualCompletion)}</td>
                            <td className="px-4 py-2 text-right">{row.fullYearCompletionRate}</td>
                            <td className="px-4 py-2 text-right">{formatNumber(row.undeliveredAmount)}</td>
                            <td className="px-4 py-2 text-center space-x-2 whitespace-nowrap">
                                <a href="#" className="font-medium text-primary-600 dark:text-primary-500 hover:underline">单据</a>
                                <a href="#" className="font-medium text-primary-600 dark:text-primary-500 hover:underline">统计</a>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default DetailedPerformanceTable;
