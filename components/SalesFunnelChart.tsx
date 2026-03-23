import React from 'react';
import { FunnelChart, Funnel, LabelList, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { SalesFunnel } from '../types';

interface SalesFunnelChartProps {
  data: SalesFunnel[];
}

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const { name, value } = payload[0].payload;
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
                <p className="label font-bold text-gray-800 dark:text-gray-200">{`${name}`}</p>
                <p className="text-gray-600 dark:text-gray-300">{`数量: ${new Intl.NumberFormat().format(value)}`}</p>
            </div>
        );
    }
    return null;
};

const SalesFunnelChart: React.FC<SalesFunnelChartProps> = ({ data }) => {
  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <FunnelChart margin={{ top: 20, right: 80, left: 20, bottom: 5 }}>
          <Tooltip content={<CustomTooltip />} />
          <Funnel
            dataKey="value"
            data={data}
            isAnimationActive
          >
            <LabelList 
                position="right" 
                fill="#6b7280" 
                stroke="none" 
                dataKey="name"
                className="dark:fill-gray-300"
            />
             {data.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={entry.fill} />
            ))}
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalesFunnelChart;
