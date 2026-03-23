import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import type { TimelinessScatterData } from '../types';

interface TimelinessChartProps {
  data: TimelinessScatterData[];
}

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const dataPoint = payload[0].payload;
        return (
            <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
                <p className="label font-bold text-gray-800 dark:text-gray-200 mb-2">{`${dataPoint.name}`}</p>
                <p className="text-gray-600 dark:text-gray-300">{`平均时长: ${dataPoint.avgDuration.toFixed(2)} 小时`}</p>
                <p className="text-gray-600 dark:text-gray-300">{`节点数量: ${dataPoint.nodeCount} 个`}</p>
                <p className="text-gray-600 dark:text-gray-300">{`参与员工: ${dataPoint.employeeCount} 人`}</p>
            </div>
        );
    }
    return null;
};

const TimelinessChart: React.FC<TimelinessChartProps> = ({ data }) => {
  // Define color palettes for each Level 2 category
  const COLOR_PALETTES: { [key: string]: string[] } = {
    '1.1': ['#8884d8', '#a39ee8', '#6d66c8', '#5751b8'], // Purple shades for 商机处理
    '1.2': ['#82ca9d', '#a1d8bb', '#63bc7e', '#45ad60'], // Green shades for 询价处理
    '1.3': ['#ffc658', '#ffd47a', '#f2b83a', '#e6a917'], // Yellow shades for 报价处理
  };

  // Generate a map of unique point names to colors
  const colorMap = new Map<string, string>();
  const level2Counters: { [key: string]: number } = {};

  data.forEach(d => {
    if (level2Counters[d.level2Id] === undefined) {
      level2Counters[d.level2Id] = 0;
    }
    const palette = COLOR_PALETTES[d.level2Id] || ['#cccccc'];
    const colorIndex = level2Counters[d.level2Id] % palette.length;
    colorMap.set(d.name, palette[colorIndex]);
    level2Counters[d.level2Id]++;
  });


  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart
          margin={{
            top: 20,
            right: 20,
            bottom: 20,
            left: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
          <XAxis 
            type="number" 
            dataKey="avgDuration" 
            name="平均时效" 
            unit="小时" 
            tick={{ fill: '#6b7280' }} 
            fontSize={12} 
            label={{ value: '平均时效 (小时)', position: 'insideBottom', offset: -10, fill: '#6b7280' }}
          />
          <YAxis 
            type="number" 
            dataKey="nodeCount" 
            name="节点数量" 
            unit="个"
            domain={[0, 1000]}
            tick={{ fill: '#6b7280' }} 
            fontSize={12}
            label={{ value: '节点数量 (个)', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
          />
          <ZAxis type="number" dataKey="employeeCount" range={[100, 1000]} name="参与员工数" unit="人" />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
          <Legend formatter={(value, entry) => <span className="text-gray-700 dark:text-gray-300">{value}</span>} />
          <Scatter name="各环节时效" data={data} fill="#8884d8">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colorMap.get(entry.name) || '#cccccc'} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimelinessChart;