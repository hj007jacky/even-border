
import React from 'react';
import {
  PieChart, Pie, Cell,
  Bar,
  ComposedChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList
} from 'recharts';

interface NewCustomerAnalysisProps {}

const COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6']; // Blue (Key Account), Amber (Biz Dev), Purple (Digital)

const NewCustomerAnalysis: React.FC<NewCustomerAnalysisProps> = () => {
  // Static data representing the current year summary for new customers by department
  const data = [
      { name: '大客户部', count: 12, sales: 850, grossProfit: 255, gpRate: 30.0 },
      { name: '业务开发部', count: 45, sales: 420, grossProfit: 105, gpRate: 25.0 },
      { name: '数字营销部', count: 158, sales: 280, grossProfit: 112, gpRate: 40.0 },
  ];

  const totalNewCustomers = data.reduce((acc, cur) => acc + cur.count, 0);

  // --- Custom Tooltips ---
  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-sm text-xs">
          <p className="font-bold text-gray-900 dark:text-white">{payload[0].name}</p>
          <p className="text-gray-600 dark:text-gray-300">数量: {payload[0].value} 位</p>
          <p className="text-gray-600 dark:text-gray-300">占比: {(payload[0].percent * 100).toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  const ChartTooltip = ({ active, payload, label }: any) => {
      if (active && payload && payload.length) {
          return (
              <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-sm text-xs">
                  <p className="font-bold text-gray-900 dark:text-white mb-1">{label}</p>
                  {payload.map((p: any) => (
                      <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
                          <span>{p.name}:</span>
                          <span className="font-semibold">
                              {p.name.includes('率') ? `${p.value}%` : `${p.value} 万`}
                          </span>
                      </p>
                  ))}
              </div>
          );
      }
      return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          新增客户分析 (本年度)
        </h2>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Module 1: Pie Chart (New Customer Count by Dept) */}
        <div className="lg:col-span-1 flex flex-col bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">
                新增客户数分布 (总计: {totalNewCustomers}位)
            </h3>
            <div className="flex-grow h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="count"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<PieTooltip />} />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-gray-900 dark:fill-white font-bold text-lg">
                            {totalNewCustomers}
                        </text>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Module 2: Combined Chart (Sales, Gross Profit, Rate) */}
        <div className="lg:col-span-2 flex flex-col bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
             <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">
                新增客户销售额 & 毛利 & 毛利率对比
            </h3>
            <div className="flex-grow h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 20, right: 0, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} interval={0} />
                        <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} label={{ value: '金额 (万元)', angle: -90, position: 'insideLeft', fill: '#9ca3af', fontSize: 10, dy: 10 }}/>
                        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={false} tickLine={false} unit="%" domain={[0, 60]} label={{ value: '毛利率', angle: 90, position: 'insideRight', fill: '#9ca3af', fontSize: 10, dy: -10 }}/>
                        <Tooltip content={<ChartTooltip />} />
                        <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '12px' }}/>
                        
                        {/* Sales Bar - Blue */}
                        <Bar yAxisId="left" dataKey="sales" name="销售额" fill="#3b82f6" barSize={40} radius={[4, 4, 0, 0]}>
                            <LabelList dataKey="sales" position="top" fill="#3b82f6" fontSize={10} />
                        </Bar>

                        {/* Gross Profit Bar - Purple */}
                        <Bar yAxisId="left" dataKey="grossProfit" name="毛利" fill="#a855f7" barSize={40} radius={[4, 4, 0, 0]}>
                            <LabelList dataKey="grossProfit" position="top" fill="#a855f7" fontSize={10} />
                        </Bar>

                        {/* GP Rate Line - Amber */}
                        <Line yAxisId="right" type="monotone" dataKey="gpRate" name="毛利率" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }}>
                             <LabelList dataKey="gpRate" position="top" fill="#f59e0b" fontSize={10} formatter={(val: number) => `${val}%`} />
                        </Line>
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>

      </div>
    </div>
  );
};

export default NewCustomerAnalysis;
