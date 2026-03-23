
import React, { useState, useMemo } from 'react';
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    BarChart, Bar, Cell, ComposedChart, ScatterChart, Scatter, ZAxis, ReferenceLine, Brush, ReferenceArea, Legend
} from 'recharts';

const MONTHS = [
    '2025年1月', '2025年2月', '2025年3月', '2025年4月', '2025年5月', 
    '2025年6月', '2025年7月', '2025年8月', '2025年9月', '2025年10月', '2025年11月', '2025年12月'
];

const FULL_YEAR_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const BlockTimeFilter: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
    <div className="relative inline-block">
        <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 pr-6 text-[10px] text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
        >
            {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-400">
            <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
        </div>
    </div>
);

const EmployeeFilterSelect: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
    <div className="relative inline-block ml-2">
        <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 pr-6 text-[10px] text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
        >
            {['全部', '员工1', '员工2', '员工3'].map(e => <option key={e} value={e}>{e}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-400">
            <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
        </div>
    </div>
);

const YearFilterSelect: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
    <div className="relative">
        <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="appearance-none bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 rounded-lg py-1 pl-3 pr-8 text-xs font-bold text-blue-600 dark:text-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
            {['2026', '2025', '2024', '2023'].map(y => <option key={y} value={y}>{y}年</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-blue-500">
            <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
        </div>
    </div>
);

const RangeMonthFilter: React.FC<{ 
    start: string; 
    end: string; 
    onStartChange: (v: string) => void;
    onEndChange: (v: string) => void;
}> = ({ start, end, onStartChange, onEndChange }) => {
    const startIdx = MONTHS.indexOf(start);
    return (
        <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-700/50 p-1 rounded-xl border border-gray-100 dark:border-gray-600">
            <select 
                value={start} 
                onChange={(e) => onStartChange(e.target.value)}
                className="appearance-none bg-transparent border-none py-0.5 px-2 text-[11px] text-primary-600 dark:text-primary-400 font-black focus:outline-none cursor-pointer"
            >
                {MONTHS.map(m => <option key={m} value={m}>{m.replace('2025年', '')}</option>)}
            </select>
            <span className="text-[10px] text-gray-400">→</span>
            <select 
                value={end} 
                onChange={(e) => onEndChange(e.target.value)}
                className="appearance-none bg-transparent border-none py-0.5 px-2 text-[11px] text-primary-600 dark:text-primary-400 font-black focus:outline-none cursor-pointer"
            >
                {MONTHS.map((m, idx) => (
                    <option key={m} value={m} disabled={idx < startIdx}>{m.replace('2025年', '')}</option>
                ))}
            </select>
        </div>
    );
};

const ProcurementEfficiencyDashboard: React.FC = () => {
    const [timeHistory, setTimeHistory] = useState('2025年9月');
    const [timeSourcing, setTimeSourcing] = useState('2025年9月');
    const [startMonth, setStartMonth] = useState('2025年1月');
    const [endMonth, setEndMonth] = useState('2025年12月');
    const [deliveryYear, setDeliveryYear] = useState('2025'); // 采购交付准时率年份
    const [sampleDevYear, setSampleDevYear] = useState('2025'); // 样品开发周期年份
    const [sourcingYear, setSourcingYear] = useState('2025'); // 询报价新品成交率年份
    const [sampleToBulkYear, setSampleToBulkYear] = useState('2025'); // 样品批量成交率年份
    const [employeeSourcing, setEmployeeSourcing] = useState('全部'); // 寻报价任务分布员工筛选
    const [employeeHistory, setEmployeeHistory] = useState('全部'); // 报价处理量与均时员工筛选

    // 缩放状态
    const [zoomState, setZoomState] = useState<{
        refAreaLeft: number | string | null;
        refAreaRight: number | string | null;
        refAreaTop: number | string | null;
        refAreaBottom: number | string | null;
        left: number | string;
        right: number | string;
        top: number | string;
        bottom: number | string;
    }>({
        refAreaLeft: null, refAreaRight: null, refAreaTop: null, refAreaBottom: null,
        left: 'dataMin', right: 'dataMax', top: 'dataMin', bottom: 'dataMax'
    });

    const summaryAnalysisData = useMemo(() => {
        const startIdx = MONTHS.indexOf(startMonth);
        const endIdx = MONTHS.indexOf(endMonth);
        const span = Math.max(1, endIdx - startIdx + 1);

        return Array.from({ length: 850 }).map((_, i) => {
            const isVHigh = i < 20;
            const isHigh = i >= 20 && i < 120;
            let freq = isVHigh ? (Math.floor(Math.random() * 30) + 60) : isHigh ? (Math.floor(Math.random() * 30) + 20) : (Math.floor(Math.random() * 12) + 1);
            const amount = isVHigh ? (Math.random() * 200 + 100) : (Math.random() * 40 + 0.1);
            const suppliers = (i % 20 === 0) ? 3 : (i % 8 === 0) ? 2 : 1; 
            const type = Math.random() > 0.95 ? '样品' : '正式';
            return {
                name: i < 5 ? ['进口伺服电机','高精密导轨组','核心控制板','压力传感器','定制结构件'][i] : `SKU-${40000 + i}`,
                freq: freq * span,
                amount: Number((amount * span).toFixed(2)),
                suppliers,
                type
            };
        }).sort((a, b) => a.freq - b.freq);
    }, [startMonth, endMonth]);

    // 12个月同比准时率数据
    const deliveryRateYoYData = useMemo(() => {
        const year = parseInt(deliveryYear);
        const currentKey = `${year}年实际`;
        const prevKey = `${year - 1}年同期`;
        
        return FULL_YEAR_LABELS.map((month, i) => {
            // 基于年份做简单的随机差异，确保切换年份时数据有变化
            const seed = year % 10;
            const currentRate = i < 9 
                ? 90 + (seed * 0.5) + Math.random() * 8 
                : 93 + (seed * 0.5) + Math.sin(i) * 2;
            const lastYearRate = 86 + (seed * 0.5) + Math.random() * 10;
            return {
                month,
                [currentKey]: Number(currentRate.toFixed(1)),
                [prevKey]: Number(lastYearRate.toFixed(1)),
                '目标线': 95
            };
        });
    }, [deliveryYear]);

    // 样品开发周期汇总数据 (12个月)
    const sampleDevCycleData = useMemo(() => {
        const year = parseInt(sampleDevYear);
        const seed = year % 10;
        return FULL_YEAR_LABELS.map((month, i) => {
            const avgCycle = 15 - (i * 0.4) + (Math.random() * 3) + (seed * 0.2);
            const sampleCount = 45 + (i * 5) + Math.round(Math.random() * 15) + (seed * 5);
            return {
                month,
                '平均开发周期': Number(avgCycle.toFixed(1)),
                '样品完成数量': sampleCount
            };
        });
    }, [sampleDevYear]);

    // 询报价新品成交率数据 (12个月)
    const sourcingConversionData = useMemo(() => {
        const year = parseInt(sourcingYear);
        const seed = year % 10;
        return FULL_YEAR_LABELS.map((month, i) => {
            const sourcingCount = 120 + Math.round(Math.sin(i) * 30 + Math.random() * 20) + (seed * 10);
            const closedCount = Math.round(sourcingCount * (0.55 + Math.random() * 0.2));
            const rate = Number(((closedCount / sourcingCount) * 100).toFixed(1));
            return {
                month,
                '询报价数量': sourcingCount,
                '成交数量': closedCount,
                '成交率': rate
            };
        });
    }, [sourcingYear]);

    // 新增: 样品批量成交率数据 (12个月, 3个月统计周期)
    const sampleToBulkConversionData = useMemo(() => {
        const year = parseInt(sampleToBulkYear);
        const seed = year % 10;
        return FULL_YEAR_LABELS.map((month, i) => {
            // 逻辑：金蝶首次采购样品订单数
            const firstSampleCount = 60 + Math.round(Math.random() * 20 + i * 2) + (seed * 5);
            // 逻辑：3个月内有批量复购的数量
            // 注意：越接近年底(10-12月)，因未满3个月观察期，数据会呈现下降趋势（符合真实业务表现）
            const observationFactor = i >= 9 ? (1 - (i - 8) * 0.2) : 1; 
            const convertedBulkCount = Math.round(firstSampleCount * (0.35 + Math.random() * 0.1) * observationFactor);
            const rate = firstSampleCount > 0 ? Number(((convertedBulkCount / firstSampleCount) * 100).toFixed(1)) : 0;
            
            return {
                month,
                '首次打样物料数': firstSampleCount,
                '转化为批量物料数': convertedBulkCount,
                '批量成交率': rate
            };
        });
    }, [sampleToBulkYear]);

    const historyEfficiencyData = useMemo(() => {
        const endIdx = MONTHS.indexOf(timeHistory);
        const startIdx = Math.max(0, endIdx - 5);
        const monthsSlice = MONTHS.slice(startIdx, endIdx + 1);

        // 员工筛选系数：如果是特定员工，单量减少，效率（时长）可能不同
        const empFactor = employeeHistory === '全部' ? 1 : 0.3 + (parseInt(employeeHistory.replace('员工', '')) || 0) * 0.05;
        const durationBias = employeeHistory === '全部' ? 0 : (employeeHistory === '员工1' ? -0.5 : 0.5);

        return monthsSlice.map((m, i) => ({
            month: m.replace('2025年', ''),
            count: Math.round((150 + Math.random() * 100 + i * 10) * empFactor),
            duration: Number((4 + Math.random() * 4 - i * 0.2 + durationBias).toFixed(1))
        }));
    }, [timeHistory, employeeHistory]);

    const sourcingStatusData = useMemo(() => {
        const factor = 1 + (MONTHS.indexOf(timeSourcing) * 0.05);
        
        // 员工筛选系数
        const empFactor = employeeSourcing === '全部' ? 1 : 0.35;
        // 简单的随机种子，让不同员工数据不同
        const seed = employeeSourcing === '全部' ? 0 : (parseInt(employeeSourcing.replace('员工', '')) || 0);

        return [
            { name: '待采购询价', value: Math.round(128 * factor * empFactor * (1 + seed * 0.1)), color: '#fb923c' },
            { name: '待采购报价', value: Math.round(85 * factor * empFactor * (1 - seed * 0.05)), color: '#818cf8' },
            { name: '报价待审核', value: Math.round(22 * factor * empFactor * (1 + seed * 0.02)), color: '#34d399' },
        ];
    }, [timeSourcing, employeeSourcing]);

    // 缩放逻辑
    const handleMouseDown = (e: any) => e && setZoomState(s => ({ ...s, refAreaLeft: e.xValue, refAreaTop: e.yValue }));
    const handleMouseMove = (e: any) => e && zoomState.refAreaLeft !== null && setZoomState(s => ({ ...s, refAreaRight: e.xValue, refAreaBottom: e.yValue }));
    const handleMouseUp = () => {
        let { refAreaLeft, refAreaRight, refAreaTop, refAreaBottom } = zoomState;
        if (refAreaLeft === refAreaRight || refAreaRight === null) {
            setZoomState(s => ({ ...s, refAreaLeft: null, refAreaRight: null, refAreaTop: null, refAreaBottom: null }));
            return;
        }
        if (typeof refAreaLeft === 'number' && typeof refAreaRight === 'number' && refAreaLeft > refAreaRight) [refAreaLeft, refAreaRight] = [refAreaRight, refAreaLeft];
        if (typeof refAreaTop === 'number' && typeof refAreaBottom === 'number' && refAreaBottom > refAreaTop) [refAreaBottom, refAreaTop] = [refAreaTop, refAreaBottom];
        setZoomState(s => ({
            ...s, refAreaLeft: null, refAreaRight: null, refAreaTop: null, refAreaBottom: null,
            left: refAreaLeft as number, right: refAreaRight as number, top: refAreaBottom as number, bottom: refAreaTop as number
        }));
    };
    const resetZoom = () => setZoomState(s => ({ ...s, left: 'dataMin', right: 'dataMax', top: 'dataMin', bottom: 'dataMax' }));

    return (
        <div className="py-2 space-y-6 pb-20">

            {/* 中间层: 采购交付准时率 */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700 w-full">
                <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                    <div className="flex items-center gap-4">
                        <h3 className="text-base font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">采购交付准时率同比趋势</h3>
                        <YearFilterSelect value={deliveryYear} onChange={setDeliveryYear} />
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-bold">
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-blue-500"></span><span className="text-blue-500">{deliveryYear}年实际</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 border-t border-dashed border-gray-400"></span><span className="text-gray-400">{parseInt(deliveryYear)-1}年同期</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 border-t border-dotted border-red-500"></span><span className="text-red-500">目标线 (95%)</span></div>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer>
                        <LineChart data={deliveryRateYoYData} margin={{ left: -10, right: 20, top: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05}/>
                            <XAxis dataKey="month" tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false} />
                            <YAxis domain={[75, 100]} tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} unit="%" />
                            <Tooltip 
                                contentStyle={{borderRadius:'16px', border:'none', boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)', padding: '12px'}} 
                                formatter={(val: number) => [`${val}%`]}
                            />
                            <Line type="monotone" dataKey={`${parseInt(deliveryYear)-1}年同期`} stroke="#cbd5e1" strokeWidth={2} strokeDasharray="8 4" dot={false} animationDuration={1500} />
                            <Line type="monotone" dataKey={`${deliveryYear}年实际`} stroke="#3b82f6" strokeWidth={4} dot={{r:4, fill:'#3b82f6', strokeWidth:2, stroke: '#fff'}} activeDot={{r:8, strokeWidth:0}} animationDuration={1000} />
                            <ReferenceLine y={95} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1.5} label={{ value: '目标 95%', position: 'insideTopRight', fontSize: 10, fill: '#ef4444', fontWeight: 'bold', offset: 10 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 样品开发周期汇总 */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700 w-full">
                <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                    <div>
                        <div className="flex items-center gap-4">
                             <h3 className="text-base font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">样品开发周期汇总分析</h3>
                             <YearFilterSelect value={sampleDevYear} onChange={setSampleDevYear} />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-bold">
                        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-indigo-100 border border-indigo-200"></span><span className="text-indigo-400 text-[9px]">样品交付量 (个)</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-orange-500"></span><span className="text-orange-500 text-[9px]">平均周期 (天)</span></div>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer>
                        <ComposedChart data={sampleDevCycleData} margin={{ left: -10, right: 20, top: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05}/>
                            <XAxis dataKey="month" tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="left" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '打样数量 (个)', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#6366f1', fontWeight: 'bold', offset: 15 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '平均周期 (天)', angle: 90, position: 'insideRight', fontSize: 10, fill: '#f59e0b', fontWeight: 'bold', offset: 15 }} />
                            <Tooltip 
                                contentStyle={{borderRadius:'16px', border:'none', boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)', padding: '12px'}} 
                            />
                            <Bar yAxisId="left" dataKey="样品完成数量" fill="#818cf8" fillOpacity={0.15} stroke="#818cf8" strokeWidth={1} barSize={40} radius={[6, 6, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="平均开发周期" stroke="#f59e0b" strokeWidth={3} dot={{r:4, fill:'#f59e0b', strokeWidth:2, stroke: '#fff'}} activeDot={{r:8}} animationDuration={2000} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 询报价新品成交率 */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700 w-full">
                <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                    <div>
                        <div className="flex items-center gap-4">
                             <h3 className="text-base font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">询报价新品成交率趋势</h3>
                             <YearFilterSelect value={sourcingYear} onChange={setSourcingYear} />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-bold">
                        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-100 border border-blue-200"></span><span className="text-blue-300">询报价数量</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-500"></span><span className="text-blue-500">成交数量</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-fuchsia-500"></span><span className="text-fuchsia-500">成交率 (%)</span></div>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer>
                        <ComposedChart data={sourcingConversionData} margin={{ left: -10, right: 20, top: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05}/>
                            <XAxis dataKey="month" tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="left" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '单据数量', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#3b82f6', fontWeight: 'bold', offset: 15 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '成交率 (%)', angle: 90, position: 'insideRight', fontSize: 10, fill: '#d946ef', fontWeight: 'bold', offset: 15 }} unit="%" />
                            <Tooltip 
                                contentStyle={{borderRadius:'16px', border:'none', boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)', padding: '12px'}} 
                            />
                            <Bar yAxisId="left" dataKey="询报价数量" fill="#3b82f6" fillOpacity={0.1} stroke="#3b82f6" strokeWidth={1} strokeDasharray="4 4" barSize={35} radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="left" dataKey="成交数量" fill="#3b82f6" barSize={20} radius={[4, 4, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="成交率" stroke="#d946ef" strokeWidth={3} dot={{r:4, fill:'#d946ef', strokeWidth:2, stroke: '#fff'}} activeDot={{r:8}} animationDuration={2500} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 新增: 样品批量成交率 (3个月统计周期) */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700 w-full">
                <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                    <div>
                        <div className="flex items-center gap-4">
                             <h3 className="text-base font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">样品批量成交率 </h3>
                             <YearFilterSelect value={sampleToBulkYear} onChange={setSampleToBulkYear} />
                        </div>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-bold">
                        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-100 border border-emerald-200"></span><span className="text-emerald-400">首次打样物料数</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500"></span><span className="text-emerald-500">转化批量物料数</span></div>
                        <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-rose-500"></span><span className="text-rose-500">成交率 (%)</span></div>
                    </div>
                </div>
                <div className="h-80">
                    <ResponsiveContainer>
                        <ComposedChart data={sampleToBulkConversionData} margin={{ left: -10, right: 20, top: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05}/>
                            <XAxis dataKey="month" tick={{fontSize: 11, fill: '#94a3b8', fontWeight: 'bold'}} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="left" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '物料款数', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#10b981', fontWeight: 'bold', offset: 15 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} label={{ value: '批量成交率 (%)', angle: 90, position: 'insideRight', fontSize: 10, fill: '#f43f5e', fontWeight: 'bold', offset: 15 }} unit="%" />
                            <Tooltip 
                                contentStyle={{borderRadius:'16px', border:'none', boxShadow:'0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)', padding: '12px'}} 
                            />
                            <Bar yAxisId="left" dataKey="首次打样物料数" fill="#10b981" fillOpacity={0.1} stroke="#10b981" strokeWidth={1} barSize={35} radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="left" dataKey="转化为批量物料数" fill="#10b981" barSize={20} radius={[4, 4, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="批量成交率" stroke="#f43f5e" strokeWidth={3} dot={{r:4, fill:'#f43f5e', strokeWidth:2, stroke: '#fff'}} activeDot={{r:8}} animationDuration={3000} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 底部功能区: 二列布局 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 寻报价当前分布 */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                        <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">寻报价当前任务分布</h3>
                        <div>
                            <BlockTimeFilter value={timeSourcing} onChange={setTimeSourcing} />
                            <EmployeeFilterSelect value={employeeSourcing} onChange={setEmployeeSourcing} />
                        </div>
                    </div>
                    <div className="h-56">
                        <ResponsiveContainer>
                            <BarChart data={sourcingStatusData} layout="vertical" margin={{ left: 30, right: 30 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.05} />
                                <XAxis type="number" hide />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    tick={{fontSize: 10, fontWeight: 'bold', fill: '#64748b'}} 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={90} 
                                />
                                <Tooltip cursor={{fill: 'rgba(0,0,0,0.02)'}} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                                    {sourcingStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 吞吐效率 */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-[1.5rem] shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-6 border-b border-gray-50 pb-4">
                        <h3 className="text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-widest">报价处理量与均时</h3>
                        <div>
                            <BlockTimeFilter value={timeHistory} onChange={setTimeHistory} />
                            <EmployeeFilterSelect value={employeeHistory} onChange={setEmployeeHistory} />
                        </div>
                    </div>
                    <div className="h-56">
                        <ResponsiveContainer>
                            <ComposedChart data={historyEfficiencyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                                <XAxis dataKey="month" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                <YAxis yAxisId="left" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                <YAxis yAxisId="right" orientation="right" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Bar yAxisId="left" dataKey="count" name="单量" fill="#f1f5f9" barSize={30} radius={[4, 4, 0, 0]} />
                                <Line yAxisId="right" type="monotone" dataKey="duration" name="均时(h)" stroke="#f59e0b" strokeWidth={3} dot={{r:4, fill:'#f59e0b'}} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProcurementEfficiencyDashboard;
