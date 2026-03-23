import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { SalesDistribution } from '../types';

interface SalesDistributionChartProps {
    data: SalesDistribution[];
}

const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

const SalesDistributionChart: React.FC<SalesDistributionChartProps> = ({ data }) => {
    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                {/* FIX: Moved data prop to PieChart to resolve TS error */}
                <PieChart data={data}>
                    <Pie
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SalesDistributionChart;
