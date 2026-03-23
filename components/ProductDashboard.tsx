import React, { useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
    PieChart, Pie, Cell, Label
} from 'recharts';
import ProductOverviewTable from './ProductOverviewTable';
import DealMaterialList from './DealMaterialList';


// 样式常量
const METRIC_CARD_STYLE = "bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between h-48";
const CHART_CARD_STYLE = "bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700";
const METRIC_TITLE_STYLE = "text-lg text-gray-500 font-medium";
const METRIC_VALUE_STYLE = "text-5xl font-black text-gray-800 dark:text-white tracking-tight";
const CHART_TITLE_STYLE = "text-lg font-bold text-gray-800 dark:text-white mb-2";

// 图表数据
const LEAD_STATUS_DATA = [
    { name: '放弃', value: 10 },
    { name: 'hold on', value: 84 },
    { name: '跟进中', value: 532 },
];

const TRACKING_STATUS_DATA = [
    { name: '2-替代方案探讨中', value: 325, color: '#3b82f6' }, // Blue
    { name: '8-已成交', value: 101, color: '#10b981' }, // Emerald
    { name: '4-价格确认中', value: 99, color: '#0ea5e9' }, // Sky
    { name: '6-客户样品验证中', value: 43, color: '#f59e0b' }, // Amber
    { name: '7-等待客户下单', value: 29, color: '#d8b4fe' }, // Purple
    { name: '3-样品申请中', value: 26, color: '#f97316' }, // Orange
    { name: '1-待完善客户信息', value: 3, color: '#94a3b8' }, // Slate
];

// 跟踪状态总潜力值数据 (按值升序排序)
const TRACKING_STATUS_POTENTIAL_DATA = [...TRACKING_STATUS_DATA].sort((a, b) => a.value - b.value);

// 客户线索数数据
const CUSTOMER_LEAD_DATA = [
    { name: '河北汇硕能源装备有限公司', value: 37 },
    { name: '青岛中鸿重型机械股份有限公司', value: 26 },
    { name: '天津孚卡尔医疗科技有限公司', value: 19 },
    { name: '武汉千航智极科技有限公司青岛分公司', value: 16 },
    { name: '江苏思格新能源技术有限公司', value: 15 },
    { name: '上海瑞柯恩激光技术有限公司', value: 14 },
    { name: '苏州上雍智能科技有限公司', value: 13 },
    { name: '上海腾丞机械科技有限公司', value: 12 },
    { name: '大连新正金属有限公司', value: 11 },
    { name: '江苏梓鹤半导体科技有限公司', value: 10 },
    { name: '湖南时铭电气有限公司', value: 9 },
    { name: '锐珂（上海）医疗器材有限公司', value: 8 },
    { name: '上海太阳生物技术有限公司', value: 7 },
    { name: '深圳市智信精密仪器有限公司', value: 7 },
    { name: '北京华航无线电测量研究所', value: 6 },
    { name: '成都四威高科技产业园有限公司', value: 6 },
    { name: '南京国电南自自动化有限公司', value: 6 },
    { name: '浙江大华技术股份有限公司', value: 5 },
    { name: '杭州海康威视数字技术股份有限公司', value: 5 },
    { name: '武汉高德红外股份有限公司', value: 4 },
    { name: '深圳迈瑞生物医疗电子股份有限公司', value: 4 },
    { name: '广州万孚生物技术股份有限公司', value: 4 },
    { name: '上海联影医疗科技股份有限公司', value: 3 },
    { name: '江苏鱼跃医疗设备股份有限公司', value: 3 },
    { name: '山东新华医疗器械股份有限公司', value: 3 },
    { name: '乐普（北京）医疗器械股份有限公司', value: 2 },
    { name: '微创医疗科学有限公司', value: 2 },
    { name: '深圳开立生物医疗科技股份有限公司', value: 2 },
    { name: '北京万东医疗科技股份有限公司', value: 2 },
    { name: '天津九安医疗电子股份有限公司', value: 1 },
    { name: '三诺生物传感股份有限公司', value: 1 },
    { name: '圣湘生物科技股份有限公司', value: 1 },
    { name: '爱博诺德（北京）医疗科技股份有限公司', value: 1 },
    { name: '健帆生物科技集团股份有限公司', value: 1 },
    { name: '欧普康视科技股份有限公司', value: 1 },
    { name: '蓝帆医疗股份有限公司', value: 1 },
    { name: '振德医疗用品股份有限公司', value: 1 },
    { name: '英科医疗科技股份有限公司', value: 1 },
    { name: '奥美医疗用品股份有限公司', value: 1 },
    { name: '稳健医疗用品股份有限公司', value: 1 },
].sort((a, b) => a.value - b.value); // 按值升序排序，以便在条形图中显示为倒金字塔或金字塔形状，根据需求调整。
// 注意：Recharts 的 BarChart layout="vertical" 时，数据顺序通常是从下到上的。
// 截图显示最上面是最长的条（37），最下面是最短的条（1）。
// 所以如果 Y轴是 category，那么数据应该是 [1, 1, ..., 37]。
// 让我们在渲染时检查。如果 layout="vertical"，默认第一个数据在最下面。
// 所以如果我们要 37 在最上面，数组应该是 [... 37] (最后)。
// 所以这里升序排序是正确的。

// 2025 新线索数量数据
const NEW_LEADS_2025_DATA = [
    { name: '凌之源', value: 101 },
    { name: '顾敏', value: 92 },
    { name: '赵曼', value: 67 },
    { name: '相海滨', value: 59 },
    { name: '安凯', value: 44 },
    { name: '王宏娟', value: 35 },
    { name: '徐骏', value: 34 },
    { name: '王向阳', value: 33 },
    { name: '沈华', value: 27 },
    { name: '方丽', value: 27 },
    { name: '韩加和', value: 16 },
    { name: '王维', value: 16 },
    { name: '邱宇', value: 14 },
    { name: '于冬东 (离职)', value: 14 },
    { name: '庄晨光', value: 13 },
    { name: '李丽', value: 13 },
    { name: '王院芳', value: 10 },
    { name: '项玉亭', value: 8 },
    { name: '杨浩浩', value: 1 },
    { name: '汪海卿', value: 1 },
    { name: '袁振忠(兼职)', value: 1 },
].sort((a, b) => a.value - b.value); // 同样按升序排序以在图表中显示为降序

// 2025 线索潜力值数据
const LEAD_POTENTIAL_2025_DATA = [
    { name: '方丽', value: 215348000 },
    { name: '徐骏', value: 193708045 },
    { name: '凌之源', value: 48008889 },
    { name: '相海滨', value: 46457980 },
    { name: '顾敏', value: 44000447 },
    { name: '王维', value: 31260540 },
    { name: '韩加和', value: 23887909 },
    { name: '王向阳', value: 16462001 },
    { name: '赵曼', value: 15361826 },
    { name: '沈华', value: 11965475 },
    { name: '安凯', value: 9840373 },
    { name: '庄晨光', value: 2185818 },
    { name: '于冬东 (离职)', value: 70713 },
    { name: '李丽', value: 54377 },
    { name: '王宏娟', value: 32106 },
    { name: '项玉亭', value: 9450 },
    { name: '袁振忠(兼职)', value: 6720 },
    { name: '邱宇', value: 1684 },
    { name: '杨浩浩', value: 0 },
    { name: '汪海卿', value: 0 },
    { name: '王院芳', value: 0 },
].sort((a, b) => a.value - b.value); // 按升序排序以在图表中显示为降序

// 按等级数量分布数据
const GRADE_QUANTITY_DATA = [
    { name: 'B', value: 58, color: '#3b82f6' }, // Blue
    { name: 'A', value: 192, color: '#14b8a6' }, // Teal
    { name: 'C', value: 146, color: '#fbbf24' }, // Amber
    { name: 'N/A', value: 230, color: '#f97316' }, // Orange
];

// 按等级项目金额分布数据
const GRADE_AMOUNT_DATA = [
    { name: 'B', value: 940505.274, color: '#3b82f6' }, // Blue
    { name: 'A', value: 64566811.441, color: '#14b8a6' }, // Teal
    { name: 'C', value: 516555.594, color: '#fbbf24' }, // Amber
];

// 项目金额数据
const PROJECT_AMOUNT_DATA = [
    { name: '中电海康无锡科技有限公司', value: 178411180.000 },
    { name: '常熟市通润机电股份设备制造有限公司', value: 132750000.000 },
    { name: '中微半导体设备（上海）股份有限公司', value: 42480000.000 },
    { name: '迪瑞医疗科技股份有限公司', value: 33791357.000 },
    { name: '上海森桥机械阀门有限公司', value: 23000000.000 },
    { name: '南通通州东大机械有限公司', value: 21300000.000 },
    { name: '溯高美索克曼电气设备（上海）有限公司', value: 19800000.000 },
    { name: '贝克曼沃玛金属技术（青岛）有限公司', value: 18500000.000 },
    { name: '瓦锡兰船用设备（苏州）有限公司', value: 17200000.000 },
    { name: '研奥电气股份有限公司', value: 16500000.000 },
    { name: 'AMLTD（美国）', value: 15800000.000 },
    { name: '安徽米度智能科技有限公司', value: 14500000.000 },
    { name: '上海谙邦半导体设备有限公司', value: 13800000.000 },
    { name: '上海旭恒精工机械制造有限公司', value: 12500000.000 },
    { name: '贝克曼库尔特生物科技(苏州)有限公司', value: 11800000.000 },
    { name: '南通通州东大机械有限公司（中微）', value: 10500000.000 },
    { name: '上海瑞柯恩激光技术有限公司', value: 9800000.000 },
    { name: '深南电路股份有限公司', value: 9200000.000 },
    { name: '瑞鼎工业技术（昆山）有限公司', value: 8500000.000 },
    { name: '上海雄捷医疗器械有限公司', value: 7800000.000 },
    { name: '航菱微(泰州)科技有限公司', value: 7200000.000 },
    { name: '美埃（中国）环境科技股份有限公司', value: 6500000.000 },
    { name: '艺达思科技（苏州）有限公司', value: 5800000.000 },
    { name: '天津孚卡尔医疗科技有限公司', value: 5200000.000 },
    { name: '上海微电子装备（集团）股份有限公司', value: 4600000.000 },
    { name: '上海宇量昇科技有限公司', value: 4000000.000 },
    { name: '青岛汉唐生物科技有限公司', value: 3500000.000 },
    { name: '宁波市佳溪电气有限公司', value: 3000000.000 },
    { name: '上海太阳生物技术有限公司', value: 2500000.000 },
    { name: '碧彩(上海)衡器技术有限公司', value: 2000000.000 },
    { name: '肯派环保设备(上海)有限公司', value: 1500000.000 },
    { name: '盛新（天津）精密机械有限公司', value: 1000000.000 },
    { name: '亨内基机械（嘉兴）有限公司', value: 500000.000 },
    { name: '科梦风电设备唐山有限公司', value: 8496.000 },
].sort((a, b) => a.value - b.value);

// 三级品类物料数数据
const LEVEL3_CATEGORY_COUNT_DATA = [
    { name: '转舌式门锁', value: 30 },
    { name: '圆形拉手', value: 14 },
    { name: '隐藏式铰链', value: 11 },
    { name: '压缩式门锁', value: 32 },
    { name: '万向脚轮', value: 16 },
    { name: '水平调整脚', value: 25 },
    { name: '普通铰链', value: 29 },
    { name: '扭矩铰链', value: 20 },
    { name: '连杆门锁', value: 14 },
    { name: '连杆', value: 13 },
    { name: '按压式门锁', value: 18 },
    { name: '弹簧销', value: 17 },
    { name: '定向脚轮', value: 8 },
    { name: '工业用机械式门锁', value: 17 },
    { name: '工业用机械式门锁附件', value: 40 },
    { name: '滑轨', value: 20 },
    { name: '脚轮', value: 10 },
    { name: '铰链', value: 74 },
    { name: '拉动式门锁', value: 20 },
    { name: '拉手', value: 14 },
];

// 三级品类分布数据 (金额)
const LEVEL3_CATEGORY_AMOUNT_DATA = [
    { name: '圆形拉手', value: 974392.650 },
    { name: '压缩式门锁', value: 1201551.734 },
    { name: '万向脚轮', value: 1369333.318 },
    { name: '椭圆拉手', value: 2162800.000 },
    { name: '水平调整脚', value: 4192429.774 },
    { name: '嵌入式拉手', value: 174441.571 },
    { name: '其他', value: 16157000.000 },
    { name: '普通支撑', value: 101839.934 },
    { name: '普通铰链', value: 6843371.300 },
    { name: '杠杆手柄', value: 348600.000 },
    { name: '滑轨', value: 4522755.111 },
    { name: '铰链', value: 1233471.386 },
    { name: '可拆卸铰链', value: 3300712.750 },
    { name: '拉动式门锁', value: 2558565.080 },
    { name: '拉手', value: 543935.000 },
    { name: '连杆门锁', value: 9913432.738 },
    { name: '铝制滑轨', value: 1619136.000 },
    { name: '明装拉手', value: 1067335.300 },
    { name: '扭矩铰链', value: 3003000.961 },
];

const HOLD_ON_REASON_DATA = [
    { name: '价格太高', count: 32, amount: 1500000 },
    { name: '项目取消', count: 15, amount: 800000 },
    { name: '竞争对手中标', count: 12, amount: 600000 },
    { name: '技术不匹配', count: 10, amount: 400000 },
    { name: '预算削减', count: 8, amount: 300000 },
    { name: '其他', count: 7, amount: 100000 },
].sort((a, b) => a.count - b.count); // Sort by count ascending for vertical bar chart

const HOLD_ON_REASON_COUNT_DATA = HOLD_ON_REASON_DATA.map(item => ({ name: item.name, value: item.count }));
const HOLD_ON_REASON_AMOUNT_DATA = HOLD_ON_REASON_DATA.map(item => ({ name: item.name, value: item.amount }));

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const formatDateInputValue = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const clampDateInputValue = (value: string, maxValue: string): string => {
    if (!value) return value;
    return value > maxValue ? maxValue : value;
};

const DateRangeFilter: React.FC = () => {
    const today = formatDateInputValue(new Date());
    const [from, setFrom] = useState<string>('');
    const [to, setTo] = useState<string>(today);

    const onFromChange = (value: string) => {
        const nextFrom = clampDateInputValue(value, today);
        setFrom(nextFrom);
        if (to && nextFrom && nextFrom > to) {
            setTo(nextFrom);
        }
    };

    const onToChange = (value: string) => {
        const nextTo = clampDateInputValue(value, today);
        setTo(nextTo);
        if (from && nextTo && from > nextTo) {
            setFrom(nextTo);
        }
    };

    return (
        <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-gray-500">时间:</span>
            <input
                type="date"
                value={from}
                onChange={(e) => onFromChange(e.target.value)}
                max={to || today}
                className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-2 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
            />
            <span className="text-[11px] font-bold text-gray-500">-</span>
            <input
                type="date"
                value={to}
                onChange={(e) => onToChange(e.target.value)}
                max={today}
                className="bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-lg py-1 px-2 text-xs font-black text-gray-700 dark:text-gray-200 cursor-pointer"
            />
        </div>
    );
};

const ProductDashboard: React.FC = () => {
    return (
        <div className="space-y-8 pb-20">
            {/* 顶栏: 核心指标 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className={METRIC_CARD_STYLE}>
                    <div className="space-y-2">
                        <p className={METRIC_TITLE_STYLE}>商机总潜力值</p>
                        <p className={METRIC_VALUE_STYLE}>66,023,872</p>
                    </div>
                    <DateRangeFilter />
                </div>
                <div className={METRIC_CARD_STYLE}>
                    <div className="space-y-2">
                        <p className={METRIC_TITLE_STYLE}>商机总潜力数</p>
                        <p className={METRIC_VALUE_STYLE}>626</p>
                    </div>
                    <DateRangeFilter />
                </div>

            </div>

            {/* 第二栏: 图表 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 总线索状态 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>总线索状态</h3>
                    <DateRangeFilter />
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={LEAD_STATUS_DATA} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="Count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40}>
                                    <Label position="top" fill="#3b82f6" fontSize={12} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 跟踪状态 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>跟踪状态</h3>
                    <DateRangeFilter />
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={TRACKING_STATUS_DATA}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={2}
                                    dataKey="value"
                                    label={({ name, value, percent }) => {
                                        return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                    }}
                                    labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                >
                                    {TRACKING_STATUS_DATA.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                    ))}
                                    <Label
                                        value="626"
                                        position="center"
                                        dy={-10}
                                        className="text-4xl font-black fill-gray-800 dark:fill-white"
                                    />
                                    <Label
                                        value="Total"
                                        position="center"
                                        dy={20}
                                        className="text-sm font-medium fill-gray-500"
                                    />
                                </Pie>
                                <Tooltip />
                                <Legend 
                                    layout="horizontal" 
                                    verticalAlign="top" 
                                    align="center"
                                    iconType="circle"
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            {/* 第三栏: 更多图表 */}
            <div className="grid grid-cols-1 gap-8">
                {/* 跟踪状态总潜力值 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>跟踪状态总潜力值</h3>
                    <DateRangeFilter />
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={TRACKING_STATUS_POTENTIAL_DATA} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 10, fill: '#64748b' }} 
                                    interval={0}
                                />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="Count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={50}>
                                    <Label position="top" fill="#3b82f6" fontSize={12} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 客户线索数 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>客户线索数</h3>
                    <DateRangeFilter />
                    <div className="h-[800px]"> {/* 增加高度以容纳更多条目 */}
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={CUSTOMER_LEAD_DATA} 
                                layout="vertical" 
                                margin={{ top: 20, right: 50, left: 150, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={220}
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="Count" fill="#82aaff" radius={[0, 4, 4, 0]} barSize={15}>
                                    <Label position="right" fill="#3b82f6" fontSize={11} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2025 新线索数量 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>2025 新线索数量</h3>
                    <DateRangeFilter />
                    <div className="h-[600px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={NEW_LEADS_2025_DATA} 
                                layout="vertical" 
                                margin={{ top: 20, right: 50, left: 60, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={80}
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="Count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                                    <Label position="right" fill="#3b82f6" fontSize={11} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2025 线索潜力值 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>2025 线索潜力值</h3>
                    <DateRangeFilter />
                    <div className="h-[600px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={LEAD_POTENTIAL_2025_DATA} 
                                layout="vertical" 
                                margin={{ top: 20, right: 100, left: 60, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis 
                                    type="number" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 10, fill: '#64748b' }} 
                                    tickFormatter={(value) => (value).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                                    domain={[0, 'auto']}
                                />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={80}
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="合计项目金额" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                                    <Label 
                                        position="right" 
                                        fill="#3b82f6" 
                                        fontSize={11} 
                                        fontWeight="bold" 
                                        formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 第四栏: 等级分布 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* 按等级数量分布 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>按等级数量分布</h3>
                        <DateRangeFilter />
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={GRADE_QUANTITY_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {GRADE_QUANTITY_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 按等级项目金额分布 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>按等级项目金额分布</h3>
                        <DateRangeFilter />
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={GRADE_AMOUNT_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {GRADE_AMOUNT_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* 项目金额 */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>项目金额</h3>
                    <DateRangeFilter />
                    <div className="h-[800px]"> {/* 增加高度以容纳更多条目 */}
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={PROJECT_AMOUNT_DATA} 
                                layout="vertical" 
                                margin={{ top: 20, right: 100, left: 200, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis 
                                    type="number" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 10, fill: '#64748b' }} 
                                    tickFormatter={(value) => (value).toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                                    domain={[0, 'auto']}
                                />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    width={220}
                                    tick={{ fontSize: 11, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="value" name="合计项目金额" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={15}>
                                    <Label 
                                        position="right" 
                                        fill="#3b82f6" 
                                        fontSize={11} 
                                        fontWeight="bold" 
                                        formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 三级品类分析 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* 三级品类物料数 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>三级品类物料数</h3>
                        <DateRangeFilter />
                        <div className="h-[500px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={LEVEL3_CATEGORY_COUNT_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {LEVEL3_CATEGORY_COUNT_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                        wrapperStyle={{ lineHeight: '24px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* 三级品类分布 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>三级品类分布</h3>
                        <DateRangeFilter />
                        <div className="h-[500px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={LEVEL3_CATEGORY_AMOUNT_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {LEVEL3_CATEGORY_AMOUNT_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                        wrapperStyle={{ lineHeight: '24px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Hold on 原因分析 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* hond on 原因分析物料数 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>hond on 原因分析物料数</h3>
                        <DateRangeFilter />
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={HOLD_ON_REASON_COUNT_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {HOLD_ON_REASON_COUNT_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                        wrapperStyle={{ lineHeight: '24px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* hond on 原因分析金额 */}
                    <div className={CHART_CARD_STYLE}>
                        <h3 className={CHART_TITLE_STYLE}>hond on 原因分析金额</h3>
                        <DateRangeFilter />
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={HOLD_ON_REASON_AMOUNT_DATA}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        dataKey="value"
                                        label={({ name, value, percent }) => {
                                            return `${name}: ${value} (${(percent * 100).toFixed(2)}%)`;
                                        }}
                                        labelLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                                    >
                                        {HOLD_ON_REASON_AMOUNT_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={1} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} />
                                    <Legend 
                                        layout="horizontal" 
                                        verticalAlign="top" 
                                        align="left"
                                        iconType="circle"
                                        wrapperStyle={{ lineHeight: '24px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* 成交物料清单 */}
            <div className="mt-8">
                <DealMaterialList />
            </div>

            {/* Hold on Reason Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Hold on Reason Count */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>Hold on 原因分析 - 数量</h3>
                    <DateRangeFilter />
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={HOLD_ON_REASON_DATA} 
                                layout="vertical"
                                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    width={100}
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 12, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="count" name="数量" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20}>
                                    <Label position="right" fill="#f59e0b" fontSize={12} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Hold on Reason Amount */}
                <div className={CHART_CARD_STYLE}>
                    <h3 className={CHART_TITLE_STYLE}>Hold on 原因分析 - 金额</h3>
                    <DateRangeFilter />
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart 
                                data={HOLD_ON_REASON_DATA} 
                                layout="vertical"
                                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.1} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                <YAxis 
                                    dataKey="name" 
                                    type="category" 
                                    width={100}
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 12, fill: '#64748b' }} 
                                />
                                <Tooltip 
                                    cursor={{ fill: '#f8fafc' }} 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                                />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Bar dataKey="amount" name="金额" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20}>
                                    <Label position="right" fill="#ef4444" fontSize={12} fontWeight="bold" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 产品总览列表 */}
            <div className="mt-8">
                <ProductOverviewTable />
            </div>
        </div>
    );
};

export default ProductDashboard;
