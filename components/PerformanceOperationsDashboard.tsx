import React, { useMemo, useState } from 'react';
import {
    Bar,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    Line,
    ComposedChart,
} from 'recharts';
import {
    generateDimensionMetricSeries,
    isSummableMetric,
    shouldShowMetric,
    parseTargetToNumber,
    performanceData,
    type Metric,
    type DashboardChartRow,
    type TimeGranularity,
} from '../performanceData';

const isRatioMetric = (metric: Metric): boolean => {
    if (typeof metric.target === 'number' && metric.target > 0 && metric.target <= 1) return true;
    if (typeof metric.target === 'string' && metric.target.includes('%')) return true;
    if (metric.formula && metric.formula.includes('100%')) return true;
    if (metric.name.includes('率')) return true;
    if (metric.name.includes('占比')) return true;
    if (metric.name.includes('完成')) return true;
    return false;
};

const isLowerBetterMetric = (metric: Metric): boolean => {
    if (typeof metric.target === 'string' && metric.target.includes('≤')) return true;
    if (metric.name.includes('周转天数')) return true;
    if (metric.name.includes('成本')) return true;
    if (metric.name.includes('流失')) return true;
    if (metric.name.includes('投诉')) return true;
    if (metric.name.includes('退货率')) return true;
    return false;
};

const formatValue = (value: number | null | undefined, metric: Metric): string => {
    if (value == null || Number.isNaN(value)) return '-';
    if (isRatioMetric(metric)) return `${value.toFixed(1)}%`;
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value);
};

const MonthlyBarsTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const metric: Metric | undefined = payload[0]?.payload?.__metric;
    if (!metric) return null;
    const dict = payload.reduce((acc: Record<string, any>, item: any) => {
        acc[item.dataKey] = item.value;
        return acc;
    }, {});
    const completionRate: number | null | undefined = payload[0]?.payload?.completionRate;
    return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg text-xs">
            <div className="font-bold text-gray-800 dark:text-gray-200 mb-2">{label}</div>
            <div className="text-gray-600 dark:text-gray-300">{`目标值: ${formatValue(dict.target, metric)}`}</div>
            <div className="text-gray-600 dark:text-gray-300">{`完成值: ${formatValue(dict.actual, metric)}`}</div>
            <div className="text-gray-600 dark:text-gray-300">
                {`完成率: ${completionRate == null || Number.isNaN(completionRate) ? '-' : `${completionRate.toFixed(1)}%`}`}
            </div>
        </div>
    );
};

const MetricCard: React.FC<{
    dimension: string;
    metric: Metric;
    currentYear: number;
    yearOptions: number[];
}> = ({ dimension, metric, currentYear, yearOptions }) => {
    const [granularity, setGranularity] = useState<TimeGranularity>('month');
    const [selectedYear, setSelectedYear] = useState<number>(currentYear);
    const [selectedEmployee, setSelectedEmployee] = useState<string>('全部门');
    const [statMonth, setStatMonth] = useState<number>(new Date().getMonth() + 1);

    const metricDepartment = useMemo(() => {
        const parts = metric.name.split('-');
        return parts.length > 1 ? parts[1] : '总';
    }, [metric.name]);

    const employeeOptions = useMemo(() => {
        return ['全部门', '员工1', '员工2', '员工3', '员工4'];
    }, []);

    const statMonthOptions = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => i + 1);
    }, []);

    const { rows, annualCompletion } = useMemo(() => {
        const scale = isRatioMetric(metric) ? 100 : 1;
        const lowerBetter = isLowerBetterMetric(metric);
        const numericTargetFromText = parseTargetToNumber(metric.target);
        const seriesYear = granularity === 'year' ? currentYear : selectedYear;

        const department = selectedEmployee === '全部门' ? '全部' : metricDepartment;
        const employee = selectedEmployee === '全部门' ? '全部' : selectedEmployee;
        const seriesStatMonth = granularity === 'month' || granularity === 'quarter' ? statMonth : undefined;

        const series = generateDimensionMetricSeries(dimension, metric.name, {
            granularity,
            year: seriesYear,
            department,
            employee,
            statMonth: seriesStatMonth,
        });

        const mappedRows: DashboardChartRow[] = series.map((p) => {
            const targetRaw = p.target ?? numericTargetFromText ?? p.baseline;
            const actualRaw = p.actual;
            const target = targetRaw * scale;
            const actual = actualRaw * scale;

            const completionRate = (() => {
                if (targetRaw === 0) {
                    if (actualRaw === 0) return 100;
                    return 0;
                }
                if (!Number.isFinite(targetRaw) || !Number.isFinite(actualRaw)) return null;
                if (lowerBetter) {
                    if (actualRaw === 0) return null;
                    return (targetRaw / actualRaw) * 100;
                }
                return (actualRaw / targetRaw) * 100;
            })();

            return {
                month: p.month,
                target,
                actual,
                baseline: p.baseline,
                completionRate,
                __metric: metric,
                __targetRaw: targetRaw,
                __actualRaw: actualRaw,
            };
        });

        const summable = isSummableMetric(metric);
        const rawTargets = mappedRows
            .map((r) => (Number.isFinite(r.__targetRaw) ? (r.__targetRaw as number) : null))
            .filter((v): v is number => v != null);
        const rawActuals = mappedRows
            .map((r) => (Number.isFinite(r.__actualRaw) ? (r.__actualRaw as number) : null))
            .filter((v): v is number => v != null);
        const aggTarget = summable
            ? rawTargets.reduce((a, b) => a + b, 0)
            : rawTargets.length
              ? rawTargets.reduce((a, b) => a + b, 0) / rawTargets.length
              : 0;
        const aggActual = summable
            ? rawActuals.reduce((a, b) => a + b, 0)
            : rawActuals.length
              ? rawActuals.reduce((a, b) => a + b, 0) / rawActuals.length
              : 0;

        const latestTarget = rawTargets[rawTargets.length - 1] ?? 0;
        const latestActual = rawActuals[rawActuals.length - 1] ?? 0;

        const completionFor = (targetRaw: number, actualRaw: number) => {
            if (targetRaw === 0) {
                if (actualRaw === 0) return 100;
                return 0;
            }
            if (!Number.isFinite(targetRaw) || !Number.isFinite(actualRaw)) return null;
            if (lowerBetter) {
                if (actualRaw === 0) return null;
                return (targetRaw / actualRaw) * 100;
            }
            return (actualRaw / targetRaw) * 100;
        };

        const computedAnnualCompletion =
            granularity === 'year' ? completionFor(latestTarget, latestActual) : completionFor(aggTarget, aggActual);

        return { rows: mappedRows, annualCompletion: computedAnnualCompletion };
    }, [currentYear, dimension, granularity, metric, metricDepartment, selectedEmployee, selectedYear, statMonth]);

    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-[1.25rem] shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="text-sm font-bold text-gray-800 dark:text-gray-200">{metric.name}</div>
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-gray-500">时间粒度:</span>
                        <select
                            value={granularity}
                            onChange={(e) => setGranularity(e.target.value as TimeGranularity)}
                            className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-3 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
                        >
                            <option value="month">月度</option>
                            <option value="quarter">季度</option>
                            <option value="year">年度</option>
                        </select>

                        {(granularity === 'month' || granularity === 'quarter') && (
                            <>
                                <span className="text-[11px] font-bold text-gray-500 ml-2">年份:</span>
                                <select
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                                    className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-3 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
                                >
                                    {yearOptions.map((y) => (
                                        <option key={y} value={y}>
                                            {y}年
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}

                        {(granularity === 'month' || granularity === 'quarter') && (
                            <>
                                <span className="text-[11px] font-bold text-gray-500 ml-2">统计月份:</span>
                                <select
                                    value={statMonth}
                                    onChange={(e) => setStatMonth(Number(e.target.value))}
                                    className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-3 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
                                >
                                    {statMonthOptions.map((m) => (
                                        <option key={m} value={m}>
                                            {m}月
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}

                        <span className="text-[11px] font-bold text-gray-500 ml-2">员工:</span>
                        <select
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-3 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
                        >
                            {employeeOptions.map((emp) => (
                                <option key={emp} value={emp}>
                                    {emp}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] text-gray-500 dark:text-gray-400">
                        {granularity === 'year' ? '最新年度完成率' : '年度完成率'}
                    </div>
                    <div
                        className={
                            annualCompletion == null || Number.isNaN(annualCompletion)
                                ? 'text-xs font-bold text-gray-500 dark:text-gray-400'
                                : annualCompletion >= 100
                                  ? 'text-xs font-bold text-emerald-600 dark:text-emerald-400'
                                  : 'text-xs font-bold text-amber-600 dark:text-amber-400'
                        }
                    >
                        {annualCompletion == null || Number.isNaN(annualCompletion) ? '-' : `${annualCompletion.toFixed(1)}%`}
                    </div>
                </div>
            </div>

            <div className="mt-3 h-64">
                <ResponsiveContainer>
                    <ComposedChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                        <XAxis dataKey="month" tick={{ fill: '#6b7280' }} fontSize={12} />
                        <YAxis
                            yAxisId="left"
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            tickFormatter={(v) => (isRatioMetric(metric) ? `${v}%` : new Intl.NumberFormat().format(v as number))}
                        />
                        <YAxis
                            yAxisId="right"
                            orientation="right"
                            tick={{ fill: '#6b7280' }}
                            fontSize={12}
                            unit="%"
                            domain={[0, 'auto']}
                        />
                        <Tooltip content={<MonthlyBarsTooltip />} />
                        <Legend />
                        <Bar yAxisId="left" dataKey="target" name="目标值" fill="#a5b4fc" radius={[6, 6, 0, 0]} />
                        <Bar yAxisId="left" dataKey="actual" name="完成值" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                        <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="completionRate"
                            name="完成率"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const PerformanceOperationsDashboard: React.FC = () => {
    const metrics = performanceData['运营'] ?? [];
    const currentYear = new Date().getFullYear();

    const yearOptions = useMemo(() => {
        return Array.from({ length: 10 }, (_, i) => currentYear - i);
    }, [currentYear]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">业绩看板 - 运营</h2>
            </div>

            <div className="space-y-4">
                {metrics.filter(shouldShowMetric).map((metric) => (
                    <MetricCard
                        key={metric.name}
                        dimension="运营"
                        metric={metric}
                        currentYear={currentYear}
                        yearOptions={yearOptions}
                    />
                ))}
            </div>
        </div>
    );
};

export default PerformanceOperationsDashboard;
