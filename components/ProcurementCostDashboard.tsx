import React, { useMemo, useState } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    ComposedChart, Line, Cell, LabelList, ReferenceLine
} from 'recharts';

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const YEARS = ['2025', '2024', '2023'];
const ALL_CATEGORIES = [
    'IC芯片', 'PCB电路板', '液晶显示屏', '电池模组', '电机电控', '高压线束', '结构冲压件', '紧固件', '注塑件', '包材辅料', 
    '被动元器件', '传感器', '电容电阻', '连接器', '散热模组', '车身控制器', '底盘件', '制动系统', '转向系统', '悬挂系统',
    '内外饰件', '座椅总成', '玻璃', '轮胎', '轮毂', '车灯', '空调系统', '热管理系统', '动力电池', '驱动电机',
    '电控系统', '车载充电机', 'DC-DC转换器', '高压配电盒', '低压线束', '多媒体主机', '仪表盘', '扬声器', '功放', '摄像头',
    '雷达', '超声波传感器', '自动驾驶域控制器', '智能座舱域控制器', '网关', 'T-BOX', '天线', '钥匙', '开关面板', '密封条',
    '橡胶件', '隔音棉', '地毯', '顶棚', '门板', '仪表台', '副仪表台', '遮阳板', '后视镜', '雨刮器'
];
const EV_CATEGORIES = [
    '非代理品牌', '代理品牌', '国产指定 (参考品牌)', '国产通用 (参考品牌)', 
    '国产通用 (非标)', '国产指定 (非标)', '国产指定 (标准)', '国产通用 (标准)'
];



// 统一样式常量
const CARD_STYLE = "bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700";
const TITLE_STYLE = "text-lg font-black text-gray-800 dark:text-white mb-6 flex items-center gap-2";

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

const ProcurementCostDashboard: React.FC = () => {
    const [selectedYear, setSelectedYear] = useState('2025');
    const [trendYear, setTrendYear] = useState('2025'); // 全局采购总额趋势年份筛选
    
    // 筛选状态
    const [selectedCategoryMonth, setSelectedCategoryMonth] = useState('9月');
    const [categorySortOrder, setCategorySortOrder] = useState<'desc' | 'asc'>('desc');
    
    const [selectedRankMonth, setSelectedRankMonth] = useState('9月');
    const [materialSortOrder, setMaterialSortOrder] = useState<'desc' | 'asc'>('desc');

    const [selectedSupplierMonth, setSelectedSupplierMonth] = useState('9月');
    const [supplierSortOrder, setSupplierSortOrder] = useState<'desc' | 'asc'>('desc');
    


    // 1. 全局总览数据 (参考)
    const globalProcurementData = useMemo(() => {
        const currentYearInt = parseInt(trendYear);
        const prevYearInt = currentYearInt - 1;
        const currentKey = `${currentYearInt}年总额`;
        const prevKey = `${prevYearInt}年总额`;

        const baseData = MONTHS.map((month, i) => {
            const seed = currentYearInt % 10;
            const totalPrev = 800 + (seed * 50) + Math.random() * 300 + i * 40;
            const totalCurrent = i < 9 
                ? totalPrev * (1.1 + Math.random() * 0.1) 
                : totalPrev * (1.15 + Math.random() * 0.05); 
            
            return {
                month,
                [prevKey]: Number(totalPrev.toFixed(1)),
                [currentKey]: Number(totalCurrent.toFixed(1)),
                '同比': Number(((totalCurrent - totalPrev) / totalPrev * 100).toFixed(1))
            };
        });

        return baseData.map((item, i, arr) => {
            let mom = 0;
            if (i > 0) {
                const prevVal = arr[i - 1][currentKey] as number;
                const currentVal = item[currentKey] as number;
                mom = ((currentVal - prevVal) / prevVal) * 100;
            }
            return { ...item, '环比': Number(mom.toFixed(1)) };
        });
    }, [trendYear]);

    // 2. EV 降本金额同比趋势数据
    const evCostReductionTrendData = useMemo(() => {
        const prevYear = parseInt(selectedYear) - 1;
        const data = MONTHS.map((month, i) => {
            const baseVal = 30 + Math.random() * 40 + i * 3;
            const currentVal = baseVal * (1.1 + Math.random() * 0.5);
            return {
                month,
                currentYearAmount: Number(currentVal.toFixed(1)),
                lastYearAmount: Number(baseVal.toFixed(1)),
                yoy: Number(((currentVal - baseVal) / baseVal * 100).toFixed(1))
            };
        });
        return data.map((item, i, arr) => {
            let mom = 0;
            if (i > 0) {
                const prevVal = arr[i - 1].currentYearAmount;
                mom = ((item.currentYearAmount - prevVal) / prevVal) * 100;
            }
            return { 
                ...item, 
                mom: Number(mom.toFixed(1)),
                [`${selectedYear}年度`]: item.currentYearAmount,
                [`${prevYear}年度`]: item.lastYearAmount
            };
        });
    }, [selectedYear]);

    // 3. EV车型降本分布 (按品类)
    const evCategoryDetailData = useMemo(() => {
        const monthIdx = MONTHS.indexOf(selectedCategoryMonth);
        const data = EV_CATEGORIES.map((cat, idx) => {
            const base = 80 + (monthIdx * 2) + (idx * 5);
            const value = Number((base * (0.8 + Math.random() * 0.4)).toFixed(1));
            return { category: cat, amount: value };
        });
        return data.sort((a, b) => b.amount - a.amount);
    }, [selectedCategoryMonth, selectedYear]);

    // 4. EV物料降本排行 (Top 10)
    const evMaterialRankingData = useMemo(() => {
         const monthIdx = MONTHS.indexOf(selectedRankMonth);
         const evMaterials = [
             '碳酸锂 (电池级)', '永磁同步电机', 'IGBT模块', '激光雷达', '自动驾驶芯片', 
             '动力电池模组', '高压线束', '电驱控制器', '车载显示屏', '热管理系统'
         ];
         return evMaterials.map((name, i) => {
             const baseValue = 30 + (12 - monthIdx) + (Math.random() * 20);
             return {
                 name,
                 amount: Number(baseValue.toFixed(1))
             };
         }).sort((a, b) => b.amount - a.amount);
    }, [selectedRankMonth, selectedYear]);

    // 5. 品类采购总额 Top 50
    const categoryProcurementData = useMemo(() => {
        const monthIdx = MONTHS.indexOf(selectedCategoryMonth);
        const data = ALL_CATEGORIES.map((cat) => {
            // 模拟采购金额
            const base = 50 + (monthIdx * 2) + (Math.random() * 200);
            const value = Number((base * (0.8 + Math.random() * 0.4)).toFixed(1));
            return { category: cat, amount: value };
        });
        
        // 排序并取 Top 50
        const sorted = data.sort((a, b) => b.amount - a.amount).slice(0, 50);
        
        // 如果用户选择升序，则在 Top 50 内部反转
        return categorySortOrder === 'desc' ? sorted : sorted.reverse();
    }, [selectedCategoryMonth, categorySortOrder, selectedYear]);

    // 5. [新增] 物料采购金额排行 (Top 50)
    const materialProcurementRankingData = useMemo(() => {
        const monthIdx = MONTHS.indexOf(selectedRankMonth);
        // 生成50个通用物料
        const baseMaterials = [
            '主控芯片 MCU-X1', '电源管理芯片 PMIC-A', '12.8寸液晶屏总成', '三元锂电池模组', '永磁同步电机 150kW', 
            '高压线束总成', '车身控制器 BCM', '前大灯总成 LED', '铝合金轮毂 19寸', 'ADAS雷达传感器',
            'PCB主板 A版', 'IGBT模块', '陶瓷电容 10uF', '精密连接器 120Pin', '散热风扇模组'
        ];
        
        return Array.from({ length: 50 }).map((_, i) => {
            const name = baseMaterials[i % baseMaterials.length] + ` (#${i + 1})`;
            // 随机生成采购金额
            const baseValue = 50 + (12 - monthIdx) * 2 + (Math.random() * 80);
            return {
                name,
                amount: Number(baseValue.toFixed(1)),
                category: ALL_CATEGORIES[i % ALL_CATEGORIES.length]
            };
        }).sort((a, b) => 
            materialSortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount
        );
    }, [selectedRankMonth, selectedYear, materialSortOrder]);

    // 6. [新增] 供应商采购总额排行 (Top 50)
    const supplierProcurementRankingData = useMemo(() => {
        const monthIdx = MONTHS.indexOf(selectedSupplierMonth);
        const baseSuppliers = [
            '立讯精密工业', '宁德时代新能源', '比亚迪电子', '舜宇光学科技', '歌尔股份', 
            '京东方科技', '中芯国际集成电路', '长电科技', '韦尔半导体', '汇顶科技',
            '瑞声科技', '蓝思科技', '欣旺达电子', '德赛西威汽车电子', '华域汽车系统',
            '福耀玻璃工业', '三花智控', '拓普集团', '均胜电子', '士兰微电子'
        ];

        return Array.from({ length: 50 }).map((_, i) => {
            const name = baseSuppliers[i % baseSuppliers.length] + ` (#${i + 1})`;
            // 随机生成采购金额
            const baseValue = 100 + (12 - monthIdx) * 5 + (Math.random() * 150);
            return {
                name,
                amount: Number(baseValue.toFixed(1))
            };
        }).sort((a, b) => 
            supplierSortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount
        );
    }, [selectedSupplierMonth, selectedYear, supplierSortOrder]);



    return (
        <div className="space-y-8 pb-20">

            {/* 1. 全局采购总额趋势分析 (参考) */}
            <div className={CARD_STYLE}>
                <div className="flex justify-between items-center mb-6">
                    <h3 className={TITLE_STYLE}>
                        <span className="w-1.5 h-6 bg-primary-500 rounded-full"></span>
                        全局采购总额趋势分析 (参考)
                    </h3>
                    <YearFilterSelect value={trendYear} onChange={setTrendYear} />
                </div>
                <div className="h-[350px]">
                    <ResponsiveContainer>
                        <ComposedChart data={globalProcurementData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} unit="%" tick={{fontSize: 11}} />
                            <Tooltip contentStyle={{borderRadius: '12px'}} />
                            <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                            <Bar yAxisId="left" dataKey={`${parseInt(trendYear) - 1}年总额`} fill="#cbd5e1" barSize={25} radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="left" dataKey={`${trendYear}年总额`} fill="#3b82f6" barSize={25} radius={[4, 4, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="同比" name="同比增长率" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#fff' }} />
                            <Line yAxisId="right" type="monotone" dataKey="环比" name="环比增长率" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#fff' }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 2. 品类采购总额 Top 50 */}
            <div className={CARD_STYLE}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                    <div>
                        <h3 className={TITLE_STYLE + " mb-0"}>
                            <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
                            品类采购总额 Top 50
                        </h3>
                        <p className="text-[10px] text-gray-400 ml-3.5 mt-1">{selectedYear}年 {selectedCategoryMonth}：采购金额前 50 的品类（单位：万元）</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">筛选月份:</span>
                            <select 
                                value={selectedCategoryMonth}
                                onChange={(e) => setSelectedCategoryMonth(e.target.value)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-emerald-600 dark:text-emerald-400 focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-sm"
                            >
                                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">排序:</span>
                            <select 
                                value={categorySortOrder}
                                onChange={(e) => setCategorySortOrder(e.target.value as any)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-blue-600 cursor-pointer shadow-sm"
                            >
                                <option value="desc">降序</option>
                                <option value="asc">升序</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    <div style={{ height: `${Math.max(500, categoryProcurementData.length * 40)}px` }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                layout="vertical" 
                                data={categoryProcurementData} 
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} strokeOpacity={0.05} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                                <YAxis 
                                    dataKey="category" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={100}
                                    tick={{fontSize: 11, fontWeight: 'bold'}} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{borderRadius: '16px', border: 'none'}} 
                                />
                                <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                                    {categoryProcurementData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={categorySortOrder === 'desc' ? `rgba(16, 185, 129, ${1 - (index * 0.015)})` : `rgba(16, 185, 129, ${0.3 + (index * 0.015)})`} />
                                    ))}
                                    <LabelList dataKey="amount" position="right" style={{fontSize: '11px', fontWeight: 'bold', fill: '#64748b'}} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 3. 物料采购金额排行 (Top 50) */}
            <div className={CARD_STYLE}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                    <div>
                        <h3 className={TITLE_STYLE + " mb-0"}>
                            <span className="w-1.5 h-6 bg-rose-500 rounded-full"></span>
                            物料采购金额排行 (Top 50)
                        </h3>
                        <p className="text-[10px] text-gray-400 ml-3.5 mt-1">按月透视：识别该月份采购金额最高的 50 项核心物料</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">筛选月份:</span>
                            <select 
                                value={selectedRankMonth}
                                onChange={(e) => setSelectedRankMonth(e.target.value)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-rose-600 cursor-pointer shadow-sm"
                            >
                                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">排序:</span>
                            <select 
                                value={materialSortOrder}
                                onChange={(e) => setMaterialSortOrder(e.target.value as any)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-blue-600 cursor-pointer shadow-sm"
                            >
                                <option value="desc">降序</option>
                                <option value="asc">升序</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    <div style={{ height: `${Math.max(500, materialProcurementRankingData.length * 40)}px` }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                layout="vertical" 
                                data={materialProcurementRankingData} 
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} strokeOpacity={0.05} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={120}
                                    tick={{fontSize: 11, fontWeight: 'bold'}} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{borderRadius: '16px', border: 'none'}} 
                                />
                                <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                                    {materialProcurementRankingData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={materialSortOrder === 'desc' ? `rgba(244, 63, 94, ${1 - (index * 0.015)})` : `rgba(244, 63, 94, ${0.3 + (index * 0.015)})`} />
                                    ))}
                                    <LabelList dataKey="amount" position="right" style={{fontSize: '11px', fontWeight: 'bold', fill: '#64748b'}} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 4. 供应商采购总额排行 (Top 50) */}
            <div className={CARD_STYLE}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                    <div>
                        <h3 className={TITLE_STYLE + " mb-0"}>
                            <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                            供应商采购总额排行 (Top 50)
                        </h3>
                        <p className="text-[10px] text-gray-400 ml-3.5 mt-1">按月透视：识别该月份采购金额最高的 50 家供应商</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">筛选月份:</span>
                            <select 
                                value={selectedSupplierMonth}
                                onChange={(e) => setSelectedSupplierMonth(e.target.value)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-purple-600 cursor-pointer shadow-sm"
                            >
                                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                            <span className="text-[11px] font-bold text-gray-500 pl-2">排序:</span>
                            <select 
                                value={supplierSortOrder}
                                onChange={(e) => setSupplierSortOrder(e.target.value as any)}
                                className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-blue-600 cursor-pointer shadow-sm"
                            >
                                <option value="desc">降序</option>
                                <option value="asc">升序</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div className="h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    <div style={{ height: `${Math.max(500, supplierProcurementRankingData.length * 40)}px` }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                layout="vertical" 
                                data={supplierProcurementRankingData} 
                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} strokeOpacity={0.05} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={140}
                                    tick={{fontSize: 11, fontWeight: 'bold'}} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{borderRadius: '16px', border: 'none'}} 
                                />
                                <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                                    {supplierProcurementRankingData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={supplierSortOrder === 'desc' ? `rgba(168, 85, 247, ${1 - (index * 0.015)})` : `rgba(168, 85, 247, ${0.3 + (index * 0.015)})`} />
                                    ))}
                                    <LabelList dataKey="amount" position="right" style={{fontSize: '11px', fontWeight: 'bold', fill: '#64748b'}} />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 5. EV物料降本总额同比趋势 */}
            <div className={CARD_STYLE}>
                <div className="mb-8">
                    <h3 className={TITLE_STYLE + " mb-0"}>
                        <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
                        EV物料降本总额同比趋势
                    </h3>
                    <p className="text-[10px] text-gray-400 ml-3.5 mt-1">展示 {selectedYear} 年度 1-12 月降本实绩与去年同期对比</p>
                </div>
                <div className="h-[400px]">
                    <ResponsiveContainer>
                        <ComposedChart data={evCostReductionTrendData} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                            <XAxis dataKey="month" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 11}} label={{ value: '降本 (万)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} unit="%" tick={{fontSize: 11}} />
                            <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                            <Legend verticalAlign="top" align="center" height={50} iconType="circle" />
                            <Bar yAxisId="left" dataKey={`${parseInt(selectedYear)-1}年度`} fill="#e2e8f0" barSize={18} radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="left" dataKey={`${selectedYear}年度`} fill="#4f46e5" barSize={18} radius={[4, 4, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="yoy" name="同比增长率" stroke="#f97316" strokeWidth={3} dot={{ r: 4 }} />
                            <Line yAxisId="right" type="monotone" dataKey="mom" name="环比增长率" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 5. EV降本分布 (按品类) */}
            <div className={CARD_STYLE}>
                <div className="flex justify-between items-center mb-6">
                    <h3 className={TITLE_STYLE + " mb-0"}>
                        <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                        EV降本分布 (按产品总类)
                    </h3>
                </div>
                <div className="h-[350px]">
                    <ResponsiveContainer>
                        <BarChart data={evCategoryDetailData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                            <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11}} label={{ value: '降本 (万)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{borderRadius: '16px', border: 'none'}} />
                            <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={40}>
                                {evCategoryDetailData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={`rgba(168, 85, 247, ${1 - (index * 0.1)})`} />
                                ))}
                                <LabelList dataKey="amount" position="top" style={{fontSize: '11px', fontWeight: 'bold', fill: '#a855f7'}} />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 6. EV物料降本排行 (Top 10) */}
            <div className={CARD_STYLE}>
                <div className="flex justify-between items-center mb-6">
                    <h3 className={TITLE_STYLE + " mb-0"}>
                        <span className="w-1.5 h-6 bg-orange-500 rounded-full"></span>
                        EV物料降本排行 (Top 10)
                    </h3>
                </div>
                <div className="h-[350px]">
                    <ResponsiveContainer>
                        <BarChart layout="vertical" data={evMaterialRankingData} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={true} strokeOpacity={0.05} />
                            <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 11}} />
                            <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 'bold'}} width={100} />
                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{borderRadius: '16px', border: 'none'}} />
                            <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                                {evMaterialRankingData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={`rgba(249, 115, 22, ${1 - (index * 0.08)})`} />
                                ))}
                                <LabelList dataKey="amount" position="right" style={{fontSize: '11px', fontWeight: 'bold', fill: '#f97316'}} />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>


        </div>
    );
};

export default ProcurementCostDashboard;
