import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { MonthlyTimelinessData } from '../types';
import { monthlyPerformanceData } from '../constants';

interface TimelinessTrendChartProps {
  data: MonthlyTimelinessData[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
        <p className="label font-bold text-gray-800 dark:text-gray-200 mb-2">{`${label}`}</p>
        {payload.map((pld: any) => (
            <p key={pld.name} style={{ color: pld.color }} className="flex justify-between items-center">
                <span>{`${pld.name}:`}</span>
                <span className="font-semibold ml-4">
                    {pld.dataKey === 'avgDuration' ? `${pld.value.toFixed(2)} 小时` : new Intl.NumberFormat().format(pld.value)}
                </span>
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const TimelinessTrendChart: React.FC<TimelinessTrendChartProps> = ({ data }) => {
    const chartData = useMemo(() => {
        if (!data || data.length === 0) return [];
        
        const monthlyAggregatedData: { 
            [key: string]: { month: string; totalNodeCount: number; totalDuration: number; nodeCountForAvg: number } 
        } = {};

        for (const item of data) {
            const month = item.month;
            if (!monthlyAggregatedData[month]) {
                monthlyAggregatedData[month] = { month, totalNodeCount: 0, totalDuration: 0, nodeCountForAvg: 0 };
            }
            monthlyAggregatedData[month].totalNodeCount += item.nodeCount;
            // For weighted average of duration
            monthlyAggregatedData[month].totalDuration += item.avgDuration * item.nodeCount;
            monthlyAggregatedData[month].nodeCountForAvg += item.nodeCount;
        }

        const result = Object.values(monthlyAggregatedData).map(d => ({
            month: d.month,
            nodeCount: d.totalNodeCount,
            avgDuration: d.nodeCountForAvg > 0 ? d.totalDuration / d.nodeCountForAvg : 0,
        }));
        
        // Ensure the chart is sorted by month correctly
        const monthOrder = monthlyPerformanceData.map(m => m.month);
        result.sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month));

        return result;

    }, [data]);

    if(chartData.length === 0) {
        return (
            <div className="h-[250px] flex items-center justify-center text-gray-500 dark:text-gray-400">
                没有可用于趋势分析的数据。
            </div>
        );
    }
    

  return (
    <div className="w-full h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis dataKey="month" tick={{ fill: '#6b7280' }} fontSize={12} />
          <YAxis 
            yAxisId="left" 
            name="节点数"
            tick={{ fill: '#8884d8' }} 
            fontSize={12}
            tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            name="平均时效" 
            unit="h"
            tick={{ fill: '#82ca9d' }} 
            fontSize={12}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line yAxisId="left" type="monotone" dataKey="nodeCount" name="节点数" stroke="#8884d8" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }}/>
          <Line yAxisId="right" type="monotone" dataKey="avgDuration" name="平均时效 (小时)" stroke="#82ca9d" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }}/>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimelinessTrendChart;
