
import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import type { MonthlyPerformance } from '../types';

interface PerformanceChartProps {
  data: MonthlyPerformance[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
          <p className="label font-bold text-gray-800 dark:text-gray-200">{`${label}`}</p>
          <p style={{ color: payload[0].color }}>{`指标金额 : ${payload[0].value?.toFixed(2)}`}</p>
          <p style={{ color: payload[1].color }}>{`实际业绩 : ${payload[1].value?.toFixed(2)}`}</p>
        </div>
      );
    }
  
    return null;
};

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
  const chartData = data.filter(d => d.actualRevenue !== null);

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart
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
          <YAxis tick={{ fill: '#6b7280' }} fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend formatter={(value) => {
              if (value === "targetRevenue") return "指标金额";
              if (value === "actualRevenue") return "实际业绩";
              return value;
          }}/>
          <Bar dataKey="targetRevenue" fill="#a5b4fc" name="指标金额" radius={[4, 4, 0, 0]} />
          <Bar dataKey="actualRevenue" fill="#3b82f6" name="实际业绩" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;
