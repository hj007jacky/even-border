import React, { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';

const excelUrl = new URL('../202509.22-10.17销售询价时效报表.xlsx', import.meta.url).href;

type InquiryGroup = {
    type: string;
    node: string;
    totalDuration?: number;
    count?: number;
    standardHours?: number;
    avgHours?: number;
    excellent?: number;
    good?: number;
    poor?: number;
};

type NodeAvgRow = {
    businessType: string;
    node: string;
    description: string;
    avgHours: number;
};

const CARD_STYLE = 'bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700';
const TITLE_STYLE = 'text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2';

function asNumber(v: unknown): number | undefined {
    if (v === null || v === undefined) return undefined;
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() !== '') {
        const n = Number(v);
        if (Number.isFinite(n)) return n;
    }
    return undefined;
}

function normalizeString(v: unknown): string {
    if (v === null || v === undefined) return '';
    return String(v).trim();
}

function fillDown<T extends Record<string, unknown>>(rows: T[], keys: string[]): T[] {
    const last: Record<string, unknown> = {};
    return rows.map((r) => {
        const next: Record<string, unknown> = { ...r };
        keys.forEach((k) => {
            const current = r[k];
            const s = normalizeString(current);
            if (s !== '') {
                last[k] = current;
            } else if (last[k] !== undefined) {
                next[k] = last[k];
            }
        });
        return next as T;
    });
}

function parseInquirySheet(rows: Array<Record<string, unknown>>): InquiryGroup[] {
    const filled = fillDown(rows, ['询价类型', '统计节点']);
    const groups = new Map<string, InquiryGroup>();

    for (const row of filled) {
        const type = normalizeString(row['询价类型']);
        const node = normalizeString(row['统计节点']);
        const metric = normalizeString(row['统计内容']);
        const value = asNumber(row['统计数据']);
        if (!type || !node || !metric) continue;

        const key = `${type}__${node}`;
        if (!groups.has(key)) groups.set(key, { type, node });
        const g = groups.get(key)!;

        if (metric === '总时长') g.totalDuration = value;
        if (metric === '数量') g.count = value;
        if (metric === '标准时长') g.standardHours = value;
        if (metric === '平均用时') g.avgHours = value;
        if (metric === '优') g.excellent = value;
        if (metric === '良') g.good = value;
        if (metric === '差') g.poor = value;
    }

    return Array.from(groups.values());
}

function parseNodeAvgRows(rows: Array<Record<string, unknown>>): NodeAvgRow[] {
    const filled = fillDown(rows, ['业务类型', '处理节点', '节点说明（行状态）']);
    const result: NodeAvgRow[] = [];
    const knownMetaKeys = new Set(['业务类型', '处理节点', '节点说明（行状态）', '统计内容']);

    for (const row of filled) {
        const stat = normalizeString(row['统计内容']);
        if (stat !== '平均时长') continue;

        const businessType = normalizeString(row['业务类型']);
        const node = normalizeString(row['处理节点']);
        const description = normalizeString(row['节点说明（行状态）']);

        const numericValues = Object.entries(row)
            .filter(([k, v]) => !knownMetaKeys.has(k) && asNumber(v) !== undefined)
            .map(([, v]) => asNumber(v)!)
            .filter((n) => Number.isFinite(n));

        if (!businessType || !node || numericValues.length === 0) continue;

        const avgHours = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
        result.push({ businessType, node, description, avgHours: Number(avgHours.toFixed(2)) });
    }

    return result;
}

const OperationsTimelinessDashboard: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [inquiryGroups, setInquiryGroups] = useState<InquiryGroup[]>([]);
    const [nodeAvgRows, setNodeAvgRows] = useState<NodeAvgRow[]>([]);
    const [selectedBusinessType, setSelectedBusinessType] = useState<string>('商机');

    useEffect(() => {
        let active = true;
        async function load() {
            try {
                setLoading(true);
                setError(null);
                const res = await fetch(excelUrl);
                const buf = await res.arrayBuffer();
                const wb = XLSX.read(buf, { type: 'array' });

                const sheetInquiry = wb.Sheets['销售询价业务时效'];
                const sheetNodeStat = wb.Sheets['业务节点时效统计'];

                const inquiryRows = sheetInquiry ? (XLSX.utils.sheet_to_json(sheetInquiry, { defval: null }) as any[]) : [];
                const nodeRows = sheetNodeStat ? (XLSX.utils.sheet_to_json(sheetNodeStat, { defval: null }) as any[]) : [];

                const parsedInquiry = parseInquirySheet(inquiryRows);
                const parsedNodeAvg = parseNodeAvgRows(nodeRows);

                if (!active) return;
                setInquiryGroups(parsedInquiry);
                setNodeAvgRows(parsedNodeAvg);

                const firstType = parsedNodeAvg[0]?.businessType;
                if (firstType) setSelectedBusinessType(firstType);
            } catch (e) {
                if (!active) return;
                setError(e instanceof Error ? e.message : '读取 Excel 失败');
            } finally {
                if (!active) return;
                setLoading(false);
            }
        }
        load();
        return () => {
            active = false;
        };
    }, []);

    const inquirySummary = useMemo(() => {
        const totalGroup = inquiryGroups.find((g) => g.type === '总计');
        const totalCount = totalGroup?.count ?? inquiryGroups.reduce((a, g) => a + (g.count ?? 0), 0);
        const totalAvg = totalGroup?.avgHours;
        const standardHours = totalGroup?.standardHours;
        const excellent = totalGroup?.excellent ?? 0;
        const good = totalGroup?.good ?? 0;
        const poor = totalGroup?.poor ?? 0;
        const classifiedTotal = excellent + good + poor;
        const complianceRate = classifiedTotal > 0 ? (excellent + good) / classifiedTotal : undefined;
        return { totalCount, totalAvg, standardHours, excellent, good, poor, complianceRate };
    }, [inquiryGroups]);

    const inquiryDistributionData = useMemo(() => {
        return inquiryGroups
            .filter((g) => g.type && g.type !== '')
            .map((g) => ({
                type: g.type,
                优: g.excellent ?? 0,
                良: g.good ?? 0,
                差: g.poor ?? 0
            }));
    }, [inquiryGroups]);

    const inquiryAvgVsStdData = useMemo(() => {
        return inquiryGroups
            .filter((g) => g.type && g.type !== '')
            .map((g) => ({
                type: g.type,
                平均用时: g.avgHours ?? 0,
                标准时长: g.standardHours ?? 0
            }));
    }, [inquiryGroups]);

    const compliancePieData = useMemo(() => {
        const pass = inquirySummary.excellent + inquirySummary.good;
        const fail = inquirySummary.poor;
        return [
            { name: '达标(优+良)', value: pass },
            { name: '超标(差)', value: fail }
        ];
    }, [inquirySummary]);

    const businessTypes = useMemo(() => {
        const s = new Set(nodeAvgRows.map((r) => r.businessType).filter(Boolean));
        return Array.from(s);
    }, [nodeAvgRows]);

    const topNodesByAvg = useMemo(() => {
        return nodeAvgRows
            .filter((r) => r.businessType === selectedBusinessType)
            .slice()
            .sort((a, b) => b.avgHours - a.avgHours)
            .slice(0, 10)
            .map((r) => ({
                node: r.node,
                avgHours: r.avgHours
            }));
    }, [nodeAvgRows, selectedBusinessType]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className={CARD_STYLE}>
                    <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">运营看板</h2>
                    <p className="text-[10px] text-gray-400 mt-1">读取 Excel 中...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6">
                <div className={CARD_STYLE}>
                    <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">运营看板</h2>
                    <p className="text-[10px] text-rose-500 mt-1">加载失败：{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div>
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">运营看板</h2>
                    <p className="text-[10px] text-gray-400 mt-0.5">销售询价时效报表（忽略“时效菜单”Sheet）</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className={CARD_STYLE}>
                    <div className={TITLE_STYLE}>
                        <span className="w-1.5 h-5 bg-indigo-500 rounded-full"></span>
                        询价数量
                    </div>
                    <div className="mt-3 text-3xl font-black text-gray-900 dark:text-white">{inquirySummary.totalCount}</div>
                </div>
                <div className={CARD_STYLE}>
                    <div className={TITLE_STYLE}>
                        <span className="w-1.5 h-5 bg-emerald-500 rounded-full"></span>
                        平均用时(小时)
                    </div>
                    <div className="mt-3 text-3xl font-black text-gray-900 dark:text-white">{inquirySummary.totalAvg ?? '-'}</div>
                    <div className="text-[10px] text-gray-400 mt-1">标准：{inquirySummary.standardHours ?? '-'} 小时</div>
                </div>
                <div className={CARD_STYLE}>
                    <div className={TITLE_STYLE}>
                        <span className="w-1.5 h-5 bg-amber-500 rounded-full"></span>
                        达标率
                    </div>
                    <div className="mt-3 text-3xl font-black text-gray-900 dark:text-white">
                        {inquirySummary.complianceRate === undefined ? '-' : `${Math.round(inquirySummary.complianceRate * 100)}%`}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1">口径：优+良 / (优+良+差)</div>
                </div>
                <div className={CARD_STYLE}>
                    <div className={TITLE_STYLE}>
                        <span className="w-1.5 h-5 bg-rose-500 rounded-full"></span>
                        达标结构
                    </div>
                    <div className="h-[120px] mt-2">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={compliancePieData} dataKey="value" nameKey="name" innerRadius={35} outerRadius={55} paddingAngle={2}>
                                    <Cell fill="#10b981" />
                                    <Cell fill="#f43f5e" />
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className={CARD_STYLE}>
                    <div className="mb-4">
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-blue-500 rounded-full"></span>
                            优/良/差 分布（按询价类型）
                        </h3>
                    </div>
                    <div className="h-[360px]">
                        <ResponsiveContainer>
                            <BarChart data={inquiryDistributionData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.08} />
                                <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'bold' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Legend />
                                <Bar dataKey="优" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="良" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="差" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={CARD_STYLE}>
                    <div className="mb-4">
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-purple-500 rounded-full"></span>
                            平均用时 vs 标准时长（小时）
                        </h3>
                    </div>
                    <div className="h-[360px]">
                        <ResponsiveContainer>
                            <BarChart data={inquiryAvgVsStdData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.08} />
                                <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'bold' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Legend />
                                <Bar dataKey="平均用时" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={28} />
                                <Bar dataKey="标准时长" fill="#94a3b8" radius={[6, 6, 0, 0]} barSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className={CARD_STYLE}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-3">
                    <div>
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-emerald-600 rounded-full"></span>
                            业务节点平均时长 Top 10（按部门均值）
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-1">数据源：Sheet「业务节点时效统计」的“平均时长”行</p>
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/30 p-1.5 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                        <span className="text-[11px] font-bold text-gray-500 pl-2">业务类型:</span>
                        <select
                            value={selectedBusinessType}
                            onChange={(e) => setSelectedBusinessType(e.target.value)}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-emerald-600 cursor-pointer shadow-sm"
                        >
                            {businessTypes.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="h-[420px]">
                    <ResponsiveContainer>
                        <BarChart layout="vertical" data={topNodesByAvg} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} strokeOpacity={0.08} />
                            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                            <YAxis type="category" dataKey="node" axisLine={false} tickLine={false} width={220} tick={{ fontSize: 11, fontWeight: 'bold' }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                            <Bar dataKey="avgHours" fill="#10b981" radius={[0, 6, 6, 0]} barSize={18} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default OperationsTimelinessDashboard;
