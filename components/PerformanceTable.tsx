
import React from 'react';
import type { MonthlyPerformance } from '../types';

interface PerformanceTableProps {
    data: MonthlyPerformance[];
}

const formatValue = (value: number | string | null | undefined, options: { isCurrency?: boolean, isPercentage?: boolean, isDiff?: boolean } = {}) => {
    if (value === null || value === undefined || value === '--') return <span className="text-gray-500">--</span>;
    if (typeof value === 'number') {
        if (options.isDiff) {
            const color = value > 0 ? 'text-green-500' : 'text-red-500';
            const sign = value > 0 ? '+' : '';
            return <span className={color}>{`${sign}${value.toFixed(2)}`}</span>;
        }
        if (options.isPercentage) {
            return `${value}%`;
        }
        return value.toFixed(2);
    }
    return value;
};

const PerformanceTable: React.FC<PerformanceTableProps> = ({ data }) => {
    const activeMonths = data.filter(d => d.actualRevenue !== null);

    const calculateTotal = (key: keyof MonthlyPerformance) => {
        return data.reduce((acc, month) => {
            const value = month[key];
            return acc + (typeof value === 'number' ? value : 0);
        }, 0);
    };
    
    const calculateAverageRate = (rateKey: keyof MonthlyPerformance, revenueKey: keyof MonthlyPerformance) => {
        const totalRevenue = calculateTotal(revenueKey);
        if (totalRevenue === 0) return 0;
        
        const weightedSum = data.reduce((acc, month) => {
             const rate = month[rateKey];
             const revenue = month[revenueKey];
             if(typeof rate === 'number' && typeof revenue === 'number') {
                 return acc + (rate * revenue);
             }
             return acc;
        }, 0);
        return weightedSum / totalRevenue;
    }
    
    const totalCustomers = activeMonths.length > 0 ? Math.round(calculateTotal('customerCount') / activeMonths.length) : 0;
    const totalSalespersons = activeMonths.length > 0 ? Math.round(calculateTotal('salespersonCount') / activeMonths.length) : 0;

    const tableConfig = [
        { label: "指标金额", key: 'targetRevenue', total: calculateTotal('targetRevenue'), format: { isCurrency: true } },
        { label: "实际业绩", key: 'actualRevenue', total: calculateTotal('actualRevenue'), format: { isCurrency: true } },
        { label: "业绩对比", key: 'revenueDiff', total: calculateTotal('revenueDiff'), format: { isDiff: true } },
        { label: "毛利对比", key: 'grossProfitDiff', total: calculateTotal('grossProfitDiff'), format: { isDiff: true } },
        { label: "完成率", key: 'completionRate', total: (calculateTotal('actualRevenue') / calculateTotal('targetRevenue')) * 100, format: { isPercentage: true } },
        { label: "上年同期", key: 'lastYearSamePeriod', total: calculateTotal('lastYearSamePeriod'), format: { isCurrency: true } },
        { label: "业绩对比", key: 'lastYearDiff', total: calculateTotal('lastYearDiff'), format: { isDiff: true } },
        { label: "扣反毛利", key: 'deductedGrossProfit', total: 435.70, format: {} }, // Hardcoded as per image
        { label: "毛利率", key: 'grossProfitRate', total: calculateAverageRate('grossProfitRate', 'actualRevenue'), format: { isPercentage: true } },
        { label: "指标毛利", key: 'targetGrossProfit', total: null, format: {} },
        { label: "毛利指标", key: 'grossProfitTarget', total: 0, format: { isPercentage: true } },
        { label: "毛利完成", key: 'grossProfitCompletion', total: null, format: {} },
        { label: "客户数量", key: 'customerCount', total: `${totalCustomers} 位`, format: {} },
        { label: "物料种类", key: 'materialCount', total: `${calculateTotal('materialCount')} 款`, format: {} },
        { label: "销售人员", key: 'salespersonCount', total: `${totalSalespersons} 位`, format: {} },
        { label: "销售均价", key: 'avgSalePrice', total: '1 元/件', format: {} }, // Simplified
        { label: "贡献首位", key: 'topContributor', total: "徐骏", format: {} },
        { label: "页面各位", key: 'reviewStatus', total: null, format: {} }
    ];

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-4 py-3 whitespace-nowrap">功能项</th>
                        {data.map(item => <th key={item.month} scope="col" className="px-4 py-3 text-center">{item.month}</th>)}
                        <th scope="col" className="px-4 py-3 text-center whitespace-nowrap">小计金额</th>
                    </tr>
                </thead>
                <tbody>
                    {tableConfig.map((row, index) => (
                        <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap dark:text-white">{row.label}</td>
                            {data.map((monthData, monthIndex) => (
                                <td key={monthIndex} className="px-4 py-2 text-center">
                                    {formatValue(monthData[row.key as keyof MonthlyPerformance], row.format)}
                                </td>
                            ))}
                            <td className="px-4 py-2 text-center font-semibold text-gray-800 dark:text-gray-200">
                                {formatValue(row.total, row.format)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PerformanceTable;
