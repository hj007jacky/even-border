import React from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { FinancialReportData } from '../types';

interface FinancialReportChartProps {
  data: FinancialReportData[];
}

const formatNumber = (value: any): string => {
    const num = Number(value);
    if (!Number.isFinite(num)) return String(value);
    if (Math.abs(num) >= 1_000_000) {
        return `${(num / 1_000_000).toFixed(1)}M`;
    }
    if (Math.abs(num) >= 1_000) {
        return `${(num / 1_000).toFixed(1)}K`;
    }
    return `${num}`;
};

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-sm">
        <p className="label font-bold text-gray-800 dark:text-gray-200 mb-2">{`${label}`}</p>
        {payload.map((pld: any) => (
            <p key={pld.name} style={{ color: pld.color }} className="flex justify-between items-center">
                <span>{`${pld.name}:`}</span>
                <span className="font-semibold ml-4">
                    {pld.unit === '%' ? `${pld.value.toFixed(2)}%` : new Intl.NumberFormat().format(pld.value)}
                </span>
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const FinancialReportChart: React.FC<FinancialReportChartProps> = ({ data }) => {
  const reversedData = [...data].reverse();

  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <ComposedChart
          data={reversedData}
          margin={{ top: 5, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis dataKey="month" tick={{ fill: '#6b7280' }} fontSize={12} />
          <YAxis
            yAxisId="left"
            tickFormatter={formatNumber}
            tick={{ fill: '#6b7280' }}
            fontSize={12}
            label={{ value: '金额', angle: -90, position: 'insideLeft', fill: '#6b7280', dy: -10, dx: -10 }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            unit="%"
            tick={{ fill: '#6b7280' }}
            fontSize={12}
            label={{ value: '毛利率 (%)', angle: 90, position: 'insideRight', fill: '#6b7280', dy: -20, dx: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{fontSize: "12px", paddingTop: "20px"}}/>
          
          {/* Business Target Bars (Stacked) */}
          <Bar yAxisId="left" dataKey="keyAccountTarget" name="大客户指标" stackId="target" fill="#a5b4fc" />
          <Bar yAxisId="left" dataKey="businessDevTarget" name="业务开发指标" stackId="target" fill="#c7d2fe" />
          <Bar yAxisId="left" dataKey="digitalMarketingTarget" name="数字营销指标" stackId="target" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
          
          {/* Actual Sales Bars (Stacked) */}
          <Bar yAxisId="left" dataKey="keyAccountSales" name="大客户业绩" stackId="sales" fill="#1d4ed8" />
          <Bar yAxisId="left" dataKey="businessDevSales" name="业务开发业绩" stackId="sales" fill="#3b82f6" />
          <Bar yAxisId="left" dataKey="digitalMarketingSales" name="数字营销业绩" stackId="sales" fill="#93c5fd" radius={[4, 4, 0, 0]} />

          {/* Gross Profit Rate Lines */}
          <Line yAxisId="right" type="monotone" dataKey="keyAccountGrossProfitRate" name="大客户-毛利率" stroke="#16a34a" strokeWidth={2} unit="%" dot={false}/>
          <Line yAxisId="right" type="monotone" dataKey="keyAccountLastYearGrossProfitRate" name="大客户-去年同期毛利率" stroke="#84cc16" strokeWidth={2} strokeDasharray="3 3" unit="%" dot={false}/>
          
          <Line yAxisId="right" type="monotone" dataKey="businessDevGrossProfitRate" name="业务开发-毛利率" stroke="#f97316" strokeWidth={2} unit="%" dot={false}/>
          <Line yAxisId="right" type="monotone" dataKey="businessDevLastYearGrossProfitRate" name="业务开发-去年同期毛利率" stroke="#fb923c" strokeWidth={2} strokeDasharray="3 3" unit="%" dot={false}/>

          <Line yAxisId="right" type="monotone" dataKey="digitalMarketingGrossProfitRate" name="数字营销-毛利率" stroke="#7e22ce" strokeWidth={2} unit="%" dot={false}/>
          <Line yAxisId="right" type="monotone" dataKey="digitalMarketingLastYearGrossProfitRate" name="数字营销-去年同期毛利率" stroke="#a855f7" strokeWidth={2} strokeDasharray="3 3" unit="%" dot={false}/>

        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FinancialReportChart;
