
import React, { useState, useMemo } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis, LabelList, ReferenceArea, ReferenceLine
} from 'recharts';

const MONTHS = [
    '2025年1月', '2025年2月', '2025年3月', '2025年4月', '2025年5月', 
    '2025年6月', '2025年7月', '2025年8月', '2025年9月'
];

const QUARTERS = ['2025年Q1', '2025年Q2', '2025年Q3', '2025年Q4'];
const SUPPLIER_FILTERS = ['全部', '特采供应商', '合格供应商'];
const PURCHASE_CATEGORIES = [
    '压铸',
    '机加工-五金件',
    '折弯-五金件',
    '冲压-五金件',
    '挤出',
    '注塑-五金件',
    '其他',
    '辊压',
    '浇铸',
    '压制通用螺钉冷镦',
    '机加工',
    '冲压垫圈',
    '通用螺母冷镦',
    '线弹簧',
    '注塑',
    '精密机加工',
    '异型冷镦',
    '卡箍',
    '硫化',
    '冲压',
    '绕制螺套',
    '松不脱螺钉',
    '绕制弹垫',
    '棒材',
    '线材',
    '量具检具',
    '锻打',
    '工具',
    '其他冷镦',
    '橡胶挤出',
    '折弯',
    '轴承',
];

const BlockTimeFilter: React.FC<{ value: string; onChange: (v: string) => void; options?: string[] }> = ({ value, onChange, options = MONTHS }) => (
    <div className="relative inline-block">
        <select 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="appearance-none bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-1 px-2 pr-6 text-[10px] text-gray-600 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500 shadow-sm cursor-pointer"
        >
            {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-400">
            <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
        </div>
    </div>
);

const ProcurementQualityDashboard: React.FC = () => {
    const [timeLifecycle, setTimeLifecycle] = useState('2025年9月');
    const [timeEval, setTimeEval] = useState('2025年Q3');
    const [timeRisk, setTimeRisk] = useState('2025年9月');
    const [riskSupplierFilter, setRiskSupplierFilter] = useState('全部');
    const [categoryFocus, setCategoryFocus] = useState('全部');
    const [matrixCategoryFocus, setMatrixCategoryFocus] = useState('全部');

    const [lifecycleMode, setLifecycleMode] = useState<'total' | 'new'>('total');
    const [evalMode, setEvalMode] = useState<'total' | 'new'>('total');

    // 生成约600个供应商数据
    const supplierMatrixData = useMemo(() => {
        return Array.from({ length: 600 }).map((_, i) => {
            const x = Math.min(95, Math.max(5, 30 + (Math.random() - 0.5) * 60 + (i % 5 === 0 ? 30 : 0)));
            const y = Math.min(95, Math.max(5, 40 + (Math.random() - 0.5) * 50 + (i % 8 === 0 ? 20 : 0)));
            const amount = Math.random() * 500 + 50;
            const category = PURCHASE_CATEGORIES[(i * 7) % PURCHASE_CATEGORIES.length];
            return {
                name: i < 10 ? ['永能','荣威','美硕','三友','中汇瑞德','欧姆龙','泰科','宏发','赛特勒','天波'][i] : `供应商${i+1}`,
                x, 
                y, 
                amount,
                category
            };
        });
    }, []);

    const filteredSupplierMatrixData = useMemo(() => {
        if (matrixCategoryFocus === '全部') return supplierMatrixData;
        return supplierMatrixData.filter((d) => d.category === matrixCategoryFocus);
    }, [matrixCategoryFocus, supplierMatrixData]);

    // 1. 供应商生命周期
    const supplierLifecycleData = useMemo(() => {
        const factor = 1 + (MONTHS.indexOf(timeLifecycle) * 0.05);
        const base = [
            { stage: '潜在', total: 80, new: 12, color: '#60a5fa' },
            { stage: '候选', total: 45, new: 8, color: '#3b82f6' },
            { stage: '临时', total: 30, new: 10, color: '#f59e0b' },
            { stage: '特采', total: 8, new: 2, color: '#f87171' },
            { stage: '合格', total: 185, new: 6, color: '#10b981' },
            { stage: '淘汰', total: 42, new: 4, color: '#6b7280' },
        ];
        return base.map(s => ({
            ...s,
            value: lifecycleMode === 'total' ? Math.round(s.total * factor) : Math.round(s.new * (0.8 + Math.random() * 0.4))
        }));
    }, [timeLifecycle, lifecycleMode]);

    // 2. 供应商绩效考核
    const supplierEvalData = useMemo(() => {
        const factor = 1 + (QUARTERS.indexOf(timeEval) * 0.08);
        const ratings = [
            { name: 'A级 (优秀)', total: 35, new: 5, color: '#10b981' },
            { name: 'B级 (合格)', total: 120, new: 18, color: '#3b82f6' },
            { name: 'C级 (整改)', total: 30, new: 6, color: '#f59e0b' },
            { name: 'D级 (不合格)', total: 10, new: 3, color: '#ef4444' },
        ];
        return ratings.map(r => ({
            name: r.name,
            value: evalMode === 'total' ? Math.round(r.total * factor) : Math.round(r.new * (0.6 + Math.random() * 0.8)),
            color: r.color
        }));
    }, [timeEval, evalMode]);

    // 3. 风险分布
    const supplierRiskData = useMemo(() => {
        return Array.from({ length: 30 }).map((_, i) => {
            const x = Math.random() * 35;
            const y = Math.random() * 12;
            const z = Math.random() * 500 + 50;
            const type = (i % 7 === 0) ? '特采供应商' : (i % 3 !== 0 ? '合格供应商' : '其他');
            return {
                x: Number(x.toFixed(1)),
                y: Number(y.toFixed(1)),
                z: Number(z.toFixed(0)),
                name: `供应商#${100 + i}`,
                isHighRisk: x > 18 || y > 6,
                type
            };
        });
    }, [timeRisk]);

    const filteredSupplierRiskData = useMemo(() => {
        if (riskSupplierFilter === '全部') return supplierRiskData;
        return supplierRiskData.filter(d => d.type === riskSupplierFilter);
    }, [riskSupplierFilter, supplierRiskData]);

    // 4. 供应商绩效对比数据
    const [perfSortConfig, setPerfSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'average', direction: 'desc' });
    
    const supplierPerformanceData = useMemo(() => {
        const suppliers = [
            '立讯精密', '宁德时代', '比亚迪', '舜宇光学', '歌尔股份', 
            '京东方', '中芯国际', '长电科技', '韦尔半导体', '汇顶科技',
            '瑞声科技', '蓝思科技', '欣旺达', '德赛西威', '华域汽车',
            '福耀玻璃', '三花智控', '拓普集团', '均胜电子', '士兰微'
        ];
        
        const data = suppliers.map(name => {
            const q1 = Math.floor(Math.random() * 20 + 80);
            const q2 = Math.floor(Math.random() * 20 + 80);
            const q3 = Math.floor(Math.random() * 20 + 80);
            const q4 = Math.floor(Math.random() * 20 + 80);
            const average = Number(((q1 + q2 + q3 + q4) / 4).toFixed(1));
            return { name, q1, q2, q3, q4, average };
        });

        return data.sort((a, b) => {
            const aValue = a[perfSortConfig.key as keyof typeof a];
            const bValue = b[perfSortConfig.key as keyof typeof b];
            if (aValue < bValue) return perfSortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return perfSortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [perfSortConfig]);

    const handleSort = (key: string) => {
        setPerfSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const categoryPositionAll = useMemo(() => {
        const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
        const riskFactor = (name: string) => {
            const t = name;
            if (['精密机加工', '量具检具', '轴承', '绕制螺套', '硫化', '浇铸', '异型冷镦'].includes(t)) return 0.9;
            if (['机加工', '机加工-五金件', '压铸', '锻打', '工具', '卡箍', '松不脱螺钉'].includes(t)) return 0.7;
            if (['注塑', '注塑-五金件', '挤出', '橡胶挤出', '折弯', '折弯-五金件', '冲压', '冲压-五金件', '冲压垫圈', '辊压', '线弹簧'].includes(t))
                return 0.45;
            if (['棒材', '线材', '通用螺母冷镦', '压制通用螺钉冷镦', '绕制弹垫', '其他冷镦'].includes(t)) return 0.3;
            return 0.55;
        };

        const impactFactor = (name: string) => {
            const t = name;
            if (['精密机加工', '轴承', '量具检具'].includes(t)) return 0.95;
            if (['机加工', '机加工-五金件', '压铸', '锻打', '注塑', '注塑-五金件'].includes(t)) return 0.75;
            if (['冲压', '冲压-五金件', '折弯', '折弯-五金件', '挤出', '橡胶挤出', '硫化'].includes(t)) return 0.55;
            if (['棒材', '线材', '通用螺母冷镦', '压制通用螺钉冷镦'].includes(t)) return 0.4;
            return 0.5;
        };

        const base = PURCHASE_CATEGORIES.map((name) => {
            const r = riskFactor(name);
            const i = impactFactor(name);
            const v = Math.random();
            const materialCount = Math.round(20 + i * 140 + v * 90);
            const purchaseAmount = Math.round((80 + i * 620 + v * 240) * 10) / 10;
            const supplierCount = Math.round(clamp(2 + (1 - r) * 22 + (1 - v) * 4, 1, 30));
            return { category: name, materialCount, purchaseAmount, supplierCount, _riskFactor: r };
        });

        const totalAmount = base.reduce((a, b) => a + b.purchaseAmount, 0) || 1;
        const withShare = base.map((b) => ({ ...b, purchaseShare: (b.purchaseAmount / totalAmount) * 100 }));
        const extent = (arr: number[]) => {
            const min = Math.min(...arr);
            const max = Math.max(...arr);
            return { min, max: max === min ? min + 1 : max };
        };
        const norm = (v: number, min: number, max: number) => (v - min) / (max - min);

        const materialExt = extent(withShare.map((d) => d.materialCount));
        const amountExt = extent(withShare.map((d) => d.purchaseAmount));
        const shareExt = extent(withShare.map((d) => d.purchaseShare));
        const supplierExt = extent(withShare.map((d) => d.supplierCount));

        const scored = withShare.map((d) => {
            const materialN = norm(d.materialCount, materialExt.min, materialExt.max);
            const amountN = norm(d.purchaseAmount, amountExt.min, amountExt.max);
            const shareN = norm(d.purchaseShare, shareExt.min, shareExt.max);
            const supplierN = norm(d.supplierCount, supplierExt.min, supplierExt.max);
            const profitImpact = clamp((0.55 * amountN + 0.3 * shareN + 0.15 * materialN) * 100, 0, 100);
            const supplyRisk = clamp((0.55 * (1 - supplierN) + 0.25 * materialN + 0.2 * d._riskFactor) * 100, 0, 100);
            const quadrant =
                profitImpact >= 50 && supplyRisk >= 50
                    ? '战略型'
                    : profitImpact >= 50 && supplyRisk < 50
                    ? '杠杆型'
                    : profitImpact < 50 && supplyRisk >= 50
                    ? '瓶颈型'
                    : '交易型';

            const orderChangeRate = clamp((-18 + Math.random() * 42) * (0.75 + profitImpact / 200), -30, 30);
            const newRatio = clamp(0.28 + orderChangeRate / 100 * 0.55 + (Math.random() - 0.5) * 0.2, 0.12, 0.85);
            const orderTotal = Math.max(5, Math.round((6 + Math.random() * 180) * (0.8 + profitImpact / 140) * (0.7 + (100 - supplyRisk) / 200)));
            const newOrders = Math.min(orderTotal, Math.max(0, Math.round(orderTotal * newRatio)));
            const oldOrders = Math.max(0, orderTotal - newOrders);

            return {
                category: d.category,
                supplyRisk: Number(supplyRisk.toFixed(1)),
                profitImpact: Number(profitImpact.toFixed(1)),
                quadrant,
                materialCount: d.materialCount,
                supplierCount: d.supplierCount,
                purchaseAmount: Number(d.purchaseAmount.toFixed(1)),
                purchaseShare: Number(d.purchaseShare.toFixed(2)),
                orderTotal,
                newOrders,
                oldOrders,
                orderChangeRate: Number(orderChangeRate.toFixed(1)),
            };
        });

        return scored;
    }, []);

    const categoryPositionData = useMemo(() => {
        if (categoryFocus === '全部') return categoryPositionAll;
        return categoryPositionAll.filter((d) => d.category === categoryFocus);
    }, [categoryFocus, categoryPositionAll]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">采购质量与绩效中心</h2>
                    <p className="text-[10px] text-gray-400 mt-0.5">实时监控供应链品质风险与准入效能</p>
                </div>
                <div className="text-right flex gap-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">系统正常</span>
                </div>
            </div>

            {/* 调整后的位置：模块1和模块2 置于顶部 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 模块1: 供应商生命周期 */}
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">准入生命周期分布</h3>
                            <div className="flex bg-gray-100 dark:bg-gray-700 p-0.5 rounded-lg mt-2">
                                <button onClick={() => setLifecycleMode('total')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${lifecycleMode === 'total' ? 'bg-white dark:bg-gray-600 shadow-sm text-primary-600' : 'text-gray-500'}`}>存量</button>
                                <button onClick={() => setLifecycleMode('new')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${lifecycleMode === 'new' ? 'bg-white dark:bg-gray-600 shadow-sm text-primary-600' : 'text-gray-500'}`}>月度新增</button>
                            </div>
                        </div>
                        <BlockTimeFilter value={timeLifecycle} onChange={setTimeLifecycle} />
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer>
                            <BarChart data={supplierLifecycleData} layout="vertical" margin={{ left: -10, right: 30 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.05} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="stage" type="category" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 'bold'}} />
                                <Tooltip cursor={{fill: 'rgba(0,0,0,0.02)'}} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                                    {supplierLifecycleData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />)}
                                    <LabelList dataKey="value" position="right" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 'bold' }} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 模块2: 考核等级评价 */}
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">季度绩效考核 (ABCD)</h3>
                            <div className="flex bg-gray-100 dark:bg-gray-700 p-0.5 rounded-lg mt-2">
                                <button onClick={() => setEvalMode('total')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${evalMode === 'total' ? 'bg-white dark:bg-gray-600 shadow-sm text-primary-600' : 'text-gray-500'}`}>全部</button>
                                <button onClick={() => setEvalMode('new')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${evalMode === 'new' ? 'bg-white dark:bg-gray-600 shadow-sm text-primary-600' : 'text-gray-500'}`}>新签评价</button>
                            </div>
                        </div>
                        <BlockTimeFilter value={timeEval} onChange={setTimeEval} options={QUARTERS} />
                    </div>
                    <div className="h-64 relative">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={supplierEvalData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                                    {supplierEvalData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{fontSize: '11px', fontWeight: 'bold', paddingTop: '10px'}} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                            <p className="text-2xl font-black text-gray-800 dark:text-white">{supplierEvalData.reduce((a,b)=>a+b.value,0)}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">供应商总数</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* 调整后的位置：供需关系矩阵 移动至此处 */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-10 flex-wrap gap-3">
                    <div>
                        <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                            <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                            供需关系矩阵
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">Supplier Dependency Matrix</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-500">采购品类:</span>
                        <BlockTimeFilter value={matrixCategoryFocus} onChange={setMatrixCategoryFocus} options={['全部', ...PURCHASE_CATEGORIES]} />
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-2">
                    {/* 左侧 Y 轴 */}
                    <div className="col-span-1 flex flex-col justify-between py-10 items-center">
                        <div className="text-[14px] font-black text-blue-700 flex flex-col items-center gap-1">
                            <span className="text-xs">强</span>
                            <div className="w-0.5 h-32 bg-gradient-to-b from-blue-600 to-blue-200"></div>
                        </div>
                        <div className="text-[14px] font-black text-blue-800 [writing-mode:vertical-rl] tracking-[0.5em] py-4">
                            供应商对我们的依赖
                        </div>
                        <div className="text-[14px] font-black text-blue-300 flex flex-col items-center gap-1">
                            <div className="w-0.5 h-16 bg-blue-100"></div>
                            <span className="text-xs">弱</span>
                        </div>
                    </div>

                    <div className="col-span-10 relative">
                        <div className="flex justify-around absolute -top-8 left-0 right-0 px-10">
                            <span className="text-[11px] font-black text-red-800/60 bg-gray-50 px-2 py-0.5 rounded shadow-sm border border-gray-100">次要型</span>
                            <span className="text-[11px] font-black text-red-800/60 bg-gray-50 px-2 py-0.5 rounded shadow-sm border border-gray-100">利用型</span>
                            <span className="text-[11px] font-black text-red-800/60 bg-gray-50 px-2 py-0.5 rounded shadow-sm border border-gray-100">发展型</span>
                            <span className="text-[11px] font-black text-red-800/60 bg-gray-50 px-2 py-0.5 rounded shadow-sm border border-gray-100">核心型</span>
                        </div>

                        <div className="absolute top-0 -right-8 bottom-0 flex flex-col justify-around py-10">
                             <span className="text-[10px] font-black text-blue-800/40 [writing-mode:vertical-rl]">核心型</span>
                             <span className="text-[10px] font-black text-blue-800/40 [writing-mode:vertical-rl]">发展型</span>
                             <span className="text-[10px] font-black text-blue-800/40 [writing-mode:vertical-rl]">利用型</span>
                             <span className="text-[10px] font-black text-blue-800/40 [writing-mode:vertical-rl]">次要型</span>
                        </div>

                        <div className="h-[550px] border-b-2 border-l-2 border-gray-200 dark:border-gray-700 rounded-bl-xl overflow-hidden bg-white">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
                                    <ReferenceArea x1={0} x2={25} y1={0} y2={100} fill="#fef9c3" fillOpacity={0.3} />
                                    <ReferenceArea x1={25} x2={50} y1={0} y2={100} fill="#fef3c7" fillOpacity={0.2} />
                                    <ReferenceArea x1={50} x2={75} y1={0} y2={100} fill="#dcfce7" fillOpacity={0.2} />
                                    <ReferenceArea x1={75} x2={100} y1={0} y2={100} fill="#dcfce7" fillOpacity={0.4} />
                                    
                                    <ReferenceLine x={25} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="5 5" />
                                    <ReferenceLine x={50} stroke="#cbd5e1" strokeWidth={2} />
                                    <ReferenceLine x={75} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="5 5" />
                                    <ReferenceLine y={25} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="5 5" />
                                    <ReferenceLine y={50} stroke="#cbd5e1" strokeWidth={2} />
                                    <ReferenceLine y={75} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="5 5" />

                                    <XAxis type="number" dataKey="x" domain={[0, 100]} hide />
                                    <YAxis type="number" dataKey="y" domain={[0, 100]} hide />
                                    <ZAxis type="number" dataKey="amount" range={[80, 500]} name="采购金额" unit="万" />
                                    
                                    <Tooltip 
                                        cursor={{ strokeDasharray: '3 3' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const d = payload[0].payload;
                                                return (
                                                    <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md px-3 py-2 border border-gray-200 rounded-xl shadow-xl text-[12px]">
                                                        <p className="font-black text-blue-600">{d.name}</p>
                                                        <p className="text-[10px] font-bold text-gray-500 mt-0.5">{d.category}</p>
                                                        <p className="text-[10px] text-gray-500 mt-1">采购金额: <span className="font-mono font-black text-gray-800 dark:text-gray-200">{Number(d.amount).toFixed(0)} 万</span></p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Scatter name="供应商" data={filteredSupplierMatrixData}>
                                        {filteredSupplierMatrixData.map((entry, index) => (
                                            <Cell 
                                                key={`cell-${index}`} 
                                                fill="#0369a1" 
                                                fillOpacity={0.4} 
                                                stroke="#0c4a6e" 
                                                strokeWidth={0.5} 
                                            />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="flex justify-between mt-4 px-2 items-center">
                            <span className="text-[12px] font-black text-red-600">弱</span>
                            <div className="flex-1 mx-6 h-0.5 bg-gradient-to-r from-red-200 via-red-400 to-red-700 relative">
                                <div className="absolute right-0 -top-1 w-2 h-2 border-t-2 border-r-2 border-red-700 rotate-45"></div>
                                <div className="absolute inset-0 flex justify-center -top-6">
                                    <span className="text-[14px] font-black text-red-800 tracking-[1em] uppercase">我们对供应商的依赖</span>
                                </div>
                            </div>
                            <span className="text-[12px] font-black text-red-800">强</span>
                        </div>
                    </div>
                    <div className="col-span-1"></div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-6 flex-wrap gap-3">
                    <div>
                        <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">品类定位（四象限）</h3>
                        <div className="mt-1 text-[10px] text-gray-400 space-y-0.5">
                            <div>收益影响 = 55%采购金额 + 30%采购占比 + 15%物料数</div>
                            <div>供应风险 = 55%(供应商数量越少越高) + 25%物料复杂度 + 20%品类风险系数</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-500">采购品类:</span>
                        <BlockTimeFilter value={categoryFocus} onChange={setCategoryFocus} options={['全部', ...PURCHASE_CATEGORIES]} />
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-1 flex flex-col justify-between py-6 items-center">
                        <div className="text-[12px] font-black text-rose-600 flex flex-col items-center gap-1">
                            <span className="text-xs">高</span>
                            <div className="w-0.5 h-32 bg-gradient-to-b from-rose-500 to-rose-100"></div>
                        </div>
                        <div className="text-[12px] font-black text-rose-700 [writing-mode:vertical-rl] tracking-[0.5em] py-4">
                            收益影响
                        </div>
                        <div className="text-[12px] font-black text-rose-300 flex flex-col items-center gap-1">
                            <div className="w-0.5 h-16 bg-rose-50"></div>
                            <span className="text-xs">低</span>
                        </div>
                    </div>

                    <div className="col-span-10">
                        <div className="h-[520px] border-b-2 border-l-2 border-gray-200 dark:border-gray-700 rounded-bl-xl overflow-hidden bg-white">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 18, right: 18, bottom: 18, left: 18 }}>
                                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />
                                    <ReferenceArea x1={50} x2={100} y1={50} y2={100} fill="#fee2e2" fillOpacity={0.35} />
                                    <ReferenceArea x1={0} x2={50} y1={50} y2={100} fill="#dbeafe" fillOpacity={0.35} />
                                    <ReferenceArea x1={50} x2={100} y1={0} y2={50} fill="#e0e7ff" fillOpacity={0.25} />
                                    <ReferenceArea x1={0} x2={50} y1={0} y2={50} fill="#fef3c7" fillOpacity={0.25} />
                                    <ReferenceLine x={50} stroke="#cbd5e1" strokeWidth={2} />
                                    <ReferenceLine y={50} stroke="#cbd5e1" strokeWidth={2} />
                                    <XAxis type="number" dataKey="supplyRisk" domain={[0, 100]} reversed hide />
                                    <YAxis type="number" dataKey="profitImpact" domain={[0, 100]} hide />
                                    <ZAxis type="number" dataKey="purchaseAmount" range={[120, 520]} name="采购金额" unit="万" />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3', stroke: '#cbd5e1' }}
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload as any;
                                            return (
                                                <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-3 border border-gray-200 dark:border-gray-600 rounded-xl shadow-xl text-[11px]">
                                                    <div className="font-black text-gray-900 dark:text-white">{d.category}</div>
                                                    <div className="text-[10px] text-gray-400 mt-0.5">{d.quadrant}</div>
                                                    <div className="space-y-1.5 mt-2">
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            供应风险: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.supplyRisk}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            收益影响: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.profitImpact}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            物料数: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.materialCount}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            供应商数: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.supplierCount}</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            采购金额: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.purchaseAmount} 万</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            采购占比: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.purchaseShare}%</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            订单环比: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.orderChangeRate >= 0 ? '+' : ''}{d.orderChangeRate}%</span>
                                                        </div>
                                                        <div className="flex justify-between gap-4 text-gray-500">
                                                            新/老订单: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.newOrders}/{d.oldOrders}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Scatter data={categoryPositionData}>
                                        {categoryPositionData.map((entry: any, index: number) => {
                                            const fill =
                                                entry.quadrant === '战略型'
                                                    ? '#ef4444'
                                                    : entry.quadrant === '杠杆型'
                                                    ? '#3b82f6'
                                                    : entry.quadrant === '瓶颈型'
                                                    ? '#6366f1'
                                                    : '#f59e0b';
                                            const stroke =
                                                entry.quadrant === '战略型'
                                                    ? '#b91c1c'
                                                    : entry.quadrant === '杠杆型'
                                                    ? '#1d4ed8'
                                                    : entry.quadrant === '瓶颈型'
                                                    ? '#4338ca'
                                                    : '#b45309';
                                            return <Cell key={`cat-${index}`} fill={fill} fillOpacity={0.75} stroke={stroke} strokeWidth={1} />;
                                        })}
                                        <LabelList dataKey="category" position="top" style={{ fontSize: '10px', fill: '#0f172a', fontWeight: 900 }} />
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="flex justify-between mt-4 px-2 items-center">
                            <span className="text-[12px] font-black text-slate-800">高</span>
                            <div className="flex-1 mx-6 h-0.5 bg-gradient-to-r from-slate-800 via-slate-300 to-slate-100 relative">
                                <div className="absolute right-0 -top-1 w-2 h-2 border-t-2 border-r-2 border-slate-200 rotate-45"></div>
                                <div className="absolute inset-0 flex justify-center -top-6">
                                    <span className="text-[12px] font-black text-slate-700 tracking-[0.6em] uppercase">供应风险（左高右低）</span>
                                </div>
                            </div>
                            <span className="text-[12px] font-black text-slate-400">低</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-5 text-[10px] font-black">
                            <div className="flex items-center gap-2">
                                <span className="inline-block w-3 h-3 rounded-sm bg-red-500"></span> 战略型（高收益 / 高风险）
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-block w-3 h-3 rounded-sm bg-blue-500"></span> 杠杆型（高收益 / 低风险）
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-block w-3 h-3 rounded-sm bg-indigo-500"></span> 瓶颈型（低收益 / 高风险）
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-block w-3 h-3 rounded-sm bg-amber-500"></span> 交易型（低收益 / 低风险）
                            </div>
                        </div>
                    </div>
                    <div className="col-span-1"></div>
                </div>
            </div>
            
            {/* 风险矩阵与异常单 */}
            <div className="grid grid-cols-1 gap-6">
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">供应商质量风险分布</h3>
                            <p className="text-[10px] text-gray-400 mt-1">气泡大小代表采购金额占用量</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <BlockTimeFilter value={timeRisk} onChange={setTimeRisk} />
                            <BlockTimeFilter value={riskSupplierFilter} onChange={setRiskSupplierFilter} options={SUPPLIER_FILTERS} />
                        </div>
                    </div>
                    <div className="flex items-center space-x-4 text-[10px] mb-6 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-lg">
                        <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span><span className="font-bold text-emerald-600">合规区</span></div>
                        <div className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5"></span><span className="font-bold text-rose-600">风险区 (交付{'>'}18% 或 退货{'>'}6%)</span></div>
                    </div>
                    <div className="h-[400px]">
                        <ResponsiveContainer>
                            <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: -10 }}>
                                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.05} />
                                <XAxis type="number" dataKey="x" name="交付异常率" unit="%" fontSize={10} axisLine={false} tickLine={false} label={{ value: '交付异常率 (%)', position: 'insideBottom', offset: -10, fontSize: 11, fontWeight: '900', fill: '#64748b' }} />
                                <YAxis type="number" dataKey="y" name="品质退货率" unit="%" fontSize={10} axisLine={false} tickLine={false} label={{ value: '品质退货率 (%)', angle: -90, position: 'insideLeft', offset: 15, fontSize: 11, fontWeight: '900', fill: '#64748b' }} />
                                <ZAxis type="number" dataKey="z" range={[80, 500]} name="采购金额" unit="W" />
                                <Tooltip cursor={{ strokeDasharray: '3 3', stroke: '#cbd5e1' }} content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        const d = payload[0].payload;
                                        return (
                                            <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-3 border border-gray-200 dark:border-gray-600 rounded-xl shadow-xl text-[11px]">
                                                <p className="font-black border-b border-gray-100 dark:border-gray-700 pb-2 mb-2 text-gray-900 dark:text-white">{d.name}</p>
                                                <div className="space-y-1.5">
                                                    <p className="flex justify-between gap-4 text-gray-500">交付异常: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.x}%</span></p>
                                                    <p className="flex justify-between gap-4 text-gray-500">品质退货: <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{d.y}%</span></p>
                                                    <p className="flex justify-between gap-4 text-primary-500 font-bold border-t pt-1.5 mt-1.5">月采购额: <span>¥{d.z} 万</span></p>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                }} />
                                <Scatter data={filteredSupplierRiskData}>
                                    {filteredSupplierRiskData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.isHighRisk ? '#f43f5e' : '#10b981'} fillOpacity={0.6} stroke={entry.isHighRisk ? '#be123c' : '#059669'} strokeWidth={1} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 新增: 供应商绩效对比 */}
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">供应商绩效对比</h3>
                            <p className="text-[10px] text-gray-400 mt-1">季度评分与年度平均表现概览</p>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">供应商</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-primary-600" onClick={() => handleSort('q1')}>Q1</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-primary-600" onClick={() => handleSort('q2')}>Q2</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-primary-600" onClick={() => handleSort('q3')}>Q3</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-primary-600" onClick={() => handleSort('q4')}>Q4</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-black text-primary-600 uppercase tracking-wider cursor-pointer hover:text-primary-800" onClick={() => handleSort('average')}>
                                        全年平均
                                        {perfSortConfig.key === 'average' && (
                                            <span className="ml-1">{perfSortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                                        )}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {supplierPerformanceData.map((supplier, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-3 whitespace-nowrap text-xs font-bold text-gray-900 dark:text-gray-100">{supplier.name}</td>
                                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">{supplier.q1}</td>
                                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">{supplier.q2}</td>
                                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">{supplier.q3}</td>
                                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">{supplier.q4}</td>
                                        <td className="px-6 py-3 whitespace-nowrap text-xs font-black text-primary-600">{supplier.average}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProcurementQualityDashboard;
