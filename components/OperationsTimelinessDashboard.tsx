import React, { useEffect, useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

type OpsRow = {
    dept: string;
    role: string;
    employee: string;
    stage: string;
    nodeCount: number;
    totalHours: number;
    avgHours: number;
    standardHours: number;
    excellent: number;
    good: number;
    poor: number;
};

type MetricKey = 'nodeCount' | 'totalHours' | 'avgHours' | 'standardHours' | 'excellent' | 'good';

type StandardPanelKey = 'quote' | 'material' | 'delivery' | 'matrix';
type StandardOverrides = Record<StandardPanelKey, Record<string, Record<string, number>>>;

const CARD_STYLE = 'bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700';
const TITLE_STYLE = 'text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2';

const DEPT_ROLE_PAIRS: Array<{ dept: string; role: string }> = [
    { dept: '业务开发部', role: '销售工程师' },
    { dept: '产品部', role: '技术工程师' },
    { dept: '采购部', role: '采购工程师' },
    { dept: '采购部', role: '采购经理' },
    { dept: '订单管理部', role: '销售工程师' },
    { dept: '订单管理部', role: '采购工程师' },
    { dept: '订单管理部', role: '采购经理' },
    { dept: '技术部', role: '技术工程师' },
    { dept: '数字营销部', role: '销售工程师' },
    { dept: '总经办', role: '总经理' },
    { dept: '大客户销售部', role: '销售工程师' },
    { dept: '大客户销售部', role: '营销总监' },
    { dept: '研发部', role: '技术工程师' },
];

const hashString = (s: string): number => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
};

const mulberry32 = (seed: number) => {
    return () => {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

function clampInt(n: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, Math.round(n)));
}

function formatHours(v: number | null | undefined): string {
    if (v === null || v === undefined || !Number.isFinite(v)) return '-';
    if (v >= 100) return `${Math.round(v)}h`;
    if (v >= 10) return `${v.toFixed(1)}h`;
    return `${v.toFixed(2)}h`;
}

function getMetricValueFromRow(row: OpsRow, metric: MetricKey): number {
    if (metric === 'nodeCount') return row.nodeCount;
    if (metric === 'totalHours') return row.totalHours;
    if (metric === 'avgHours') return row.avgHours;
    if (metric === 'standardHours') return row.standardHours;
    if (metric === 'excellent') return row.excellent;
    if (metric === 'good') return row.good;
    return 0;
}

const OperationsTimelinessDashboard: React.FC = () => {
    const STANDARD_OVERRIDES_STORAGE_KEY = 'ops_standard_overrides_v1';

    const stageOptions = useMemo(
        () => [
            '商机-提交',
            '商机-转售前',
            '商机-转办',
            '商机-转销售',
            '商机-转销售询价单',
            '销售询价-待销售处理',
            '销售询价-待采购处理',
            '销售询价-待销售报价',
            '销售询价-待技术处理',
            '销售询价-已报价',
            '销售询价-已取消',
            '销售报价-提交',
            '销售报价-审核通过',
            '销售报价-转办',
            '销售报价-审核驳回',
        ],
        []
    );

    const deptRolePairs = DEPT_ROLE_PAIRS;

    const departments = useMemo(() => ['全部部门', ...Array.from(new Set(deptRolePairs.map((x) => x.dept)))], [deptRolePairs]);
    const employeePool = useMemo(
        () => [
            '张伟',
            '王伟',
            '王芳',
            '李伟',
            '李娜',
            '张敏',
            '刘伟',
            '王静',
            '李强',
            '张磊',
            '陈伟',
            '杨洋',
            '赵磊',
            '黄婷',
            '周杰',
            '吴倩',
            '徐涛',
            '孙丽',
            '胡凯',
            '朱敏',
            '高峰',
            '林涛',
            '何静',
            '郭强',
            '马超',
            '罗婷',
            '梁杰',
            '宋佳',
            '郑伟',
            '谢娜',
        ],
        []
    );

    const employeesByDeptRole = useMemo(() => {
        const map: Record<string, string[]> = {};
        deptRolePairs.forEach((p) => {
            const key = `${p.dept}||${p.role}`;
            const rand = mulberry32(hashString(`emp|${key}`));
            const count = p.role.includes('总经理') || p.role.includes('总监') ? 1 : p.role.includes('经理') ? 2 : 3;
            const deptShort = p.dept.replace(/部$/, '').slice(0, 2);
            const used = new Set<string>();
            const names: string[] = [];
            while (names.length < count) {
                const idx = Math.floor(rand() * employeePool.length);
                const base = employeePool[idx] ?? `员工${names.length + 1}`;
                const name = `${base}（${deptShort}）`;
                if (used.has(name)) continue;
                used.add(name);
                names.push(name);
            }
            map[key] = names;
        });
        return map;
    }, [deptRolePairs, employeePool]);

    const matrixDeptGroups = useMemo(() => {
        const all = departments.filter((d) => d !== '全部部门');
        const salesTeamPriority = ['业务开发部', '数字营销部', '大客户部', '大客户销售部'];
        const salesTeam = salesTeamPriority.filter((d) => all.includes(d));
        const remaining = all.filter((d) => !salesTeam.includes(d));
        return { salesTeam, remaining, ordered: [...salesTeam, ...remaining] };
    }, [departments]);

    const materialDeptColumns = useMemo(() => {
        return ['技术部', '质量部', '仓储部'];
    }, []);

    const deliveryDeptColumns = useMemo(() => {
        return ['订单管理部', '质量部', '技术部', '采购部', '仓储部', '仓库'];
    }, []);

    const rolesAll = useMemo(() => ['全部岗位', ...Array.from(new Set(deptRolePairs.map((x) => x.role)))], [deptRolePairs]);
    const seriesList = useMemo(
        () =>
            deptRolePairs.map((p) => ({
                key: `${p.dept}-${p.role}`,
                dept: p.dept,
                role: p.role,
                label: `${p.dept} ${p.role}`,
            })),
        [deptRolePairs]
    );

    const employeeModeNone = '不展示员工';
    const employeeModeAll = '全部员工';
    const handlerModeNone = '不展示处理人';
    const handlerModeAll = '全部处理人';

    const [selectedDept, setSelectedDept] = useState('全部部门');
    const [selectedRole, setSelectedRole] = useState('全部岗位');
    const [selectedEmployee, setSelectedEmployee] = useState(employeeModeNone);
    const [selectedMetric, setSelectedMetric] = useState<MetricKey>('avgHours');
    const [seriesVisible, setSeriesVisible] = useState<Record<string, boolean>>(() => {
        const m: Record<string, boolean> = {};
        DEPT_ROLE_PAIRS.forEach((p) => {
            m[`${p.dept}-${p.role}`] = true;
        });
        return m;
    });

    const [standardOverrides, setStandardOverrides] = useState<StandardOverrides>(() => {
        const empty: StandardOverrides = { quote: {}, material: {}, delivery: {}, matrix: {} };
        try {
            const raw = localStorage.getItem(STANDARD_OVERRIDES_STORAGE_KEY);
            if (!raw) return empty;
            const parsed = JSON.parse(raw) as Partial<StandardOverrides> | null;
            if (!parsed || typeof parsed !== 'object') return empty;
            return {
                quote: parsed.quote && typeof parsed.quote === 'object' ? (parsed.quote as StandardOverrides['quote']) : {},
                material: parsed.material && typeof parsed.material === 'object' ? (parsed.material as StandardOverrides['material']) : {},
                delivery: parsed.delivery && typeof parsed.delivery === 'object' ? (parsed.delivery as StandardOverrides['delivery']) : {},
                matrix: parsed.matrix && typeof parsed.matrix === 'object' ? (parsed.matrix as StandardOverrides['matrix']) : {},
            };
        } catch {
            return empty;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STANDARD_OVERRIDES_STORAGE_KEY, JSON.stringify(standardOverrides));
        } catch {}
    }, [STANDARD_OVERRIDES_STORAGE_KEY, standardOverrides]);

    const getEffectiveStd = (panel: StandardPanelKey, nodeKey: string, role: string, fallbackStd: number) => {
        const v = standardOverrides[panel]?.[nodeKey]?.[role];
        return typeof v === 'number' && Number.isFinite(v) ? v : fallbackStd;
    };

    const setStdOverride = (panel: StandardPanelKey, nodeKey: string, role: string, hours: number) => {
        if (!Number.isFinite(hours) || hours <= 0) return;
        setStandardOverrides((prev) => {
            const nextPanel = { ...(prev[panel] ?? {}) };
            const nextNode = { ...(nextPanel[nodeKey] ?? {}) };
            nextNode[role] = Number(hours);
            nextPanel[nodeKey] = nextNode;
            return { ...prev, [panel]: nextPanel };
        });
    };

    const clearStdOverride = (panel: StandardPanelKey, nodeKey: string, role: string) => {
        setStandardOverrides((prev) => {
            const panelMap = prev[panel];
            const nodeMap = panelMap?.[nodeKey];
            if (!nodeMap || nodeMap[role] === undefined) return prev;
            const nextNode = { ...nodeMap };
            delete nextNode[role];
            const nextPanel = { ...panelMap };
            if (Object.keys(nextNode).length === 0) {
                delete nextPanel[nodeKey];
            } else {
                nextPanel[nodeKey] = nextNode;
            }
            return { ...prev, [panel]: nextPanel };
        });
    };

    const roles = useMemo(() => {
        if (selectedDept === '全部部门') return rolesAll;
        const pairs = deptRolePairs.filter((p) => p.dept === selectedDept);
        return ['全部岗位', ...Array.from(new Set(pairs.map((x) => x.role)))];
    }, [deptRolePairs, rolesAll, selectedDept]);

    const employeeOptions = useMemo(() => {
        const list: string[] = [];
        deptRolePairs.forEach((p) => {
            if (selectedDept !== '全部部门' && p.dept !== selectedDept) return;
            if (selectedRole !== '全部岗位' && p.role !== selectedRole) return;
            const key = `${p.dept}||${p.role}`;
            const employees = employeesByDeptRole[key] ?? [];
            employees.forEach((e) => list.push(e));
        });
        return [employeeModeNone, employeeModeAll, ...Array.from(new Set(list))];
    }, [deptRolePairs, employeesByDeptRole, selectedDept, selectedRole]);

    const metricOptions: Array<{ key: MetricKey; label: string }> = useMemo(
        () => [
            { key: 'nodeCount', label: '节点数量' },
            { key: 'totalHours', label: '总时长' },
            { key: 'avgHours', label: '平均时长' },
            { key: 'standardHours', label: '标准时长' },
            { key: 'excellent', label: '优' },
            { key: 'good', label: '良' },
        ],
        []
    );

    const materialModules = useMemo(
        () => [
            {
                key: 'edoms',
                name: 'E-DOMS建料时效',
                dept: '技术部',
                steps: ['创建', '技术工程师审批', '技术主管审批'],
                handlers: ['技术工程师A', '技术工程师B', '技术主管'],
            },
            {
                key: 'base_info',
                name: '基础信息时效',
                dept: '技术部',
                steps: ['创建', '信息完善', '审核发布'],
                handlers: ['技术工程师A', '技术工程师B', '技术主管'],
            },
            {
                key: 'controlled_drawing',
                name: '受控图纸时效',
                dept: '技术部',
                steps: ['创建', '技术工程师审批', '技术主管审批'],
                handlers: ['技术工程师A', '技术工程师B', '技术主管'],
            },
            {
                key: 'qc_item',
                name: '质检项目时效',
                dept: '质量部',
                steps: ['创建', '质量工程师审批', '质量主管审批'],
                handlers: ['质量工程师A', '质量工程师B', '质量主管'],
            },
            {
                key: 'packaging_info',
                name: '包装信息时效',
                dept: '仓储部',
                steps: ['创建', '仓储专员确认', '仓储主管审批'],
                handlers: ['仓储专员A', '仓储专员B', '仓储主管'],
            },
        ],
        []
    );

    const [materialModuleKey, setMaterialModuleKey] = useState<string>('edoms');
    const [materialMetric, setMaterialMetric] = useState<MetricKey>('avgHours');
    const [materialHandlerFocus, setMaterialHandlerFocus] = useState<string>(handlerModeNone);
    const [materialHandlerVisible, setMaterialHandlerVisible] = useState<Record<string, boolean>>(() => ({}));

    const currentMaterialModule = useMemo(() => {
        return materialModules.find((m) => m.key === materialModuleKey) ?? materialModules[0];
    }, [materialModuleKey, materialModules]);

    const materialHandlers = useMemo(() => {
        return ['全部处理人', ...currentMaterialModule.handlers];
    }, [currentMaterialModule.handlers]);

    const materialRows = useMemo(() => {
        const out: Array<{
            moduleKey: string;
            moduleName: string;
            dept: string;
            step: string;
            handler: string;
            nodeCount: number;
            totalHours: number;
            avgHours: number;
            standardHours: number;
            excellent: number;
            good: number;
            poor: number;
        }> = [];

        const standardByModule: Record<string, Record<string, number>> = {
            edoms: { 创建: 2, 技术工程师审批: 8, 技术主管审批: 6 },
            base_info: { 创建: 1, 信息完善: 6, 审核发布: 4 },
            controlled_drawing: { 创建: 2, 技术工程师审批: 12, 技术主管审批: 8 },
            qc_item: { 创建: 1, 质量工程师审批: 6, 质量主管审批: 6 },
            packaging_info: { 创建: 1, 仓储专员确认: 4, 仓储主管审批: 3 },
        };

        for (const mod of materialModules) {
            const stdMap = standardByModule[mod.key] ?? {};
            for (const step of mod.steps) {
                const std = stdMap[step] ?? 6;
                for (const handler of mod.handlers) {
                    const seed = `material|${mod.key}|${mod.dept}|${handler}|${step}`;
                    const rand = mulberry32(hashString(seed));

                    const deptFactor = 0.9 + ((hashString(mod.dept) % 17) / 100);
                    const handlerFactor = 0.86 + ((hashString(handler) % 23) / 100);
                    const stepFactor = 0.9 + ((hashString(step) % 19) / 100);
                    const volumeBase = 6 + rand() * 120;
                    const nodeCount = clampInt(volumeBase * deptFactor * stepFactor, 2, 360);

                    const perfBase = 0.7 + rand() * 1.0;
                    const avgHours = Math.max(0.08, Number((std * perfBase * handlerFactor).toFixed(2)));
                    const totalHours = Number((avgHours * nodeCount).toFixed(2));

                    const ratio = std > 0 ? avgHours / std : 1;
                    const baseExcellent = ratio <= 0.85 ? 0.62 : ratio <= 1 ? 0.42 : 0.22;
                    const baseGood = ratio <= 0.85 ? 0.30 : ratio <= 1 ? 0.45 : 0.35;
                    const excellent = clampInt(nodeCount * Math.max(0.05, baseExcellent + (rand() - 0.5) * 0.16), 0, nodeCount);
                    const good = clampInt(nodeCount * Math.max(0.05, baseGood + (rand() - 0.5) * 0.14), 0, nodeCount - excellent);
                    const poor = Math.max(0, nodeCount - excellent - good);

                    out.push({
                        moduleKey: mod.key,
                        moduleName: mod.name,
                        dept: mod.dept,
                        step,
                        handler,
                        nodeCount,
                        totalHours,
                        avgHours,
                        standardHours: std,
                        excellent,
                        good,
                        poor,
                    });
                }
            }
        }
        return out;
    }, [materialModules]);

    const materialSeriesList = useMemo(() => {
        return currentMaterialModule.handlers.map((handler) => ({
            key: handler,
            label: handler,
        }));
    }, [currentMaterialModule.handlers]);

    const materialSeriesVisible = useMemo(() => {
        const next: Record<string, boolean> = {};
        materialSeriesList.forEach((s) => {
            const existing = materialHandlerVisible[s.key];
            next[s.key] = existing === undefined ? true : existing;
        });
        return next;
    }, [materialHandlerVisible, materialSeriesList]);

    const materialFilteredRows = useMemo(() => {
        return materialRows.filter((r) => {
            if (r.moduleKey !== materialModuleKey) return false;
            if (materialHandlerFocus !== '全部处理人' && r.handler !== materialHandlerFocus) return false;
            if (materialSeriesVisible[r.handler] === false) return false;
            return true;
        });
    }, [materialHandlerFocus, materialModuleKey, materialRows, materialSeriesVisible]);

    const materialSummary = useMemo(() => {
        const nodeCount = materialFilteredRows.reduce((a, r) => a + r.nodeCount, 0);
        const totalHours = materialFilteredRows.reduce((a, r) => a + r.totalHours, 0);
        const avgHours = nodeCount > 0 ? totalHours / nodeCount : 0;
        const stdWeighted = nodeCount > 0 ? materialFilteredRows.reduce((a, r) => a + r.standardHours * r.nodeCount, 0) / nodeCount : 0;
        const excellent = materialFilteredRows.reduce((a, r) => a + r.excellent, 0);
        const good = materialFilteredRows.reduce((a, r) => a + r.good, 0);
        return { nodeCount, totalHours, avgHours, stdHours: stdWeighted, excellent, good };
    }, [materialFilteredRows]);

    const materialMetricLabel = metricOptions.find((m) => m.key === materialMetric)?.label ?? '指标';

    const materialChartData = useMemo(() => {
        const steps = currentMaterialModule.steps;
        return steps.map((step) => {
            const row: Record<string, any> = { step };
            materialSeriesList.forEach((s) => {
                const match = materialRows.find((r) => r.moduleKey === materialModuleKey && r.step === step && r.handler === s.key);
                const value = (() => {
                    if (!match) return 0;
                    if (materialMetric === 'nodeCount') return match.nodeCount;
                    if (materialMetric === 'totalHours') return match.totalHours;
                    if (materialMetric === 'avgHours') return match.avgHours;
                    if (materialMetric === 'standardHours') return match.standardHours;
                    if (materialMetric === 'excellent') return match.excellent;
                    if (materialMetric === 'good') return match.good;
                    return 0;
                })();
                row[s.key] = value;
            });
            return row;
        });
    }, [currentMaterialModule.steps, materialMetric, materialModuleKey, materialRows, materialSeriesList]);

    const materialYTickFormatter = (v: any) =>
        materialMetric === 'totalHours' || materialMetric === 'avgHours' || materialMetric === 'standardHours' ? formatHours(Number(v)) : String(v);

    const materialSeriesColors = useMemo(() => {
        const palette = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#a855f7', '#84cc16', '#f97316', '#0ea5e9'];
        const out: Record<string, string> = {};
        materialSeriesList.forEach((s) => {
            out[s.key] = palette[hashString(`material|${s.key}`) % palette.length];
        });
        return out;
    }, [materialSeriesList]);

    const deliveryModules = useMemo(
        () => [
            {
                key: 'product_delivery',
                name: '产品交付时效',
                dept: '订单管理部',
                dataSource: '金蝶（无现成报表，可按销售订单审核日期 vs 出库时间比对）',
                steps: ['销售订单审核', '仓库拣配', '出库复核', '出库完成'],
                handlers: ['订单管理员A', '订单管理员B', '仓库管理员', '出库复核员'],
            },
            {
                key: 'po_delivery',
                name: '采购订单交付时效',
                dept: '订单管理部',
                dataSource: '金蝶（无现成报表，可按采购订单日期 vs 收料通知单日期比对）',
                steps: ['采购订单下发', '供应商发货', '到货通知', '收料完成'],
                handlers: ['采购跟单A', '采购跟单B', '收料员', '仓库管理员'],
            },
            {
                key: 'po_ordering',
                name: '采购订单下单时效',
                dept: '订单管理部',
                dataSource: '金蝶（无现成报表，可按计划订单日期 vs 采购订单日期比对）',
                steps: ['计划订单生成', '采购订单创建', '采购订单审核', '采购订单下发'],
                handlers: ['采购工程师A', '采购工程师B', '采购经理'],
            },
            {
                key: 'po_leadtime_reply',
                name: '采购订单交期回复时效',
                dept: '订单管理部',
                dataSource: '金蝶-采购管理-订单交期回复周期',
                steps: ['采购订单下发', '供应商确认', '交期回复', '交期确认完成'],
                handlers: ['采购跟单A', '采购跟单B', '供应商对接人'],
            },
            {
                key: 'qc_timeliness',
                name: '质检时效',
                dept: '质量部',
                dataSource: '金蝶-质量管理-报表-检验单时效汇总-月份',
                steps: ['收料完成', '检验派工', '检验执行', '检验完成'],
                handlers: ['质检员A', '质检员B', '质量主管'],
            },
            {
                key: 'shipment_report',
                name: '质量出货报告分析',
                dept: '质量部',
                dataSource: '金蝶-质量管理-报表-质量出货报告分析',
                steps: ['出货完成', '报告编制', '审核签发', '归档完成'],
                handlers: ['质量工程师A', '质量工程师B', '质量主管'],
            },
            {
                key: 'quality_issue',
                name: '品质异常处理时效',
                dept: '质量部',
                dataSource: '金蝶-质量管理-报表-品质异常单处理汇总',
                steps: ['异常发起', '原因分析', '措施确认', '关闭完成'],
                handlers: ['质量工程师A', '技术工程师', '采购工程师', '仓库管理员'],
            },
            {
                key: 'quality_issue_tech',
                name: '技术判定时效',
                dept: '技术部',
                dataSource: '金蝶：品质异常单处理时间明细',
                steps: ['异常分派', '技术判定', '判定输出'],
                handlers: ['技术工程师A', '技术工程师B', '技术主管'],
            },
            {
                key: 'quality_issue_dev',
                name: '开发确认时效',
                dept: '采购部',
                dataSource: '金蝶：品质异常单处理时间明细',
                steps: ['异常分派', '供应商/开发确认', '确认输出'],
                handlers: ['采购工程师A', '采购工程师B', '采购经理'],
            },
            {
                key: 'quality_issue_purch',
                name: '采购处理时效',
                dept: '订单管理部',
                dataSource: '金蝶：品质异常单处理时间明细',
                steps: ['异常分派', '采购处理', '处理完成'],
                handlers: ['采购跟单A', '采购跟单B', '采购主管'],
            },
            {
                key: 'quality_issue_return',
                name: '仓库退货时效',
                dept: '仓储部',
                dataSource: '金蝶：品质异常单处理时间明细',
                steps: ['退货申请', '退货拣配', '退货出库', '退货完成'],
                handlers: ['仓库管理员', '仓储专员A', '仓储主管'],
            },
            {
                key: 'inbound_timeliness',
                name: '入库时效',
                dept: '仓库',
                dataSource: '金蝶-供应链-库存管理-进货时效表/进货时效明细',
                steps: ['到货通知', '收料', '上架', '入库完成'],
                handlers: ['收料员', '上架员', '仓库管理员'],
            },
            {
                key: 'outbound_timeliness',
                name: '仓库出库时效',
                dept: '仓库',
                dataSource: '金蝶-供应链-库存管理-发货时效表',
                steps: ['出库单生成', '拣货', '复核', '发货完成'],
                handlers: ['拣货员', '复核员', '发货员', '仓库管理员'],
            },
        ],
        []
    );

    const [deliveryModuleKey, setDeliveryModuleKey] = useState<string>('product_delivery');
    const [deliveryMetric, setDeliveryMetric] = useState<MetricKey>('avgHours');
    const [deliveryHandlerFocus, setDeliveryHandlerFocus] = useState<string>(handlerModeNone);
    const [deliveryHandlerVisible, setDeliveryHandlerVisible] = useState<Record<string, boolean>>(() => ({}));

    const currentDeliveryModule = useMemo(() => {
        return deliveryModules.find((m) => m.key === deliveryModuleKey) ?? deliveryModules[0];
    }, [deliveryModuleKey, deliveryModules]);

    const deliveryHandlers = useMemo(() => {
        return ['全部处理人', ...currentDeliveryModule.handlers];
    }, [currentDeliveryModule.handlers]);

    const deliveryRows = useMemo(() => {
        const out: Array<{
            moduleKey: string;
            moduleName: string;
            dept: string;
            step: string;
            handler: string;
            nodeCount: number;
            totalHours: number;
            avgHours: number;
            standardHours: number;
            excellent: number;
            good: number;
            poor: number;
        }> = [];

        const standardByModule: Record<string, Record<string, number>> = {
            product_delivery: { 销售订单审核: 2, 仓库拣配: 6, 出库复核: 3, 出库完成: 1 },
            po_delivery: { 采购订单下发: 2, 供应商发货: 24, 到货通知: 6, 收料完成: 4 },
            po_ordering: { 计划订单生成: 4, 采购订单创建: 4, 采购订单审核: 6, 采购订单下发: 2 },
            po_leadtime_reply: { 采购订单下发: 2, 供应商确认: 12, 交期回复: 24, 交期确认完成: 6 },
            qc_timeliness: { 收料完成: 1, 检验派工: 2, 检验执行: 10, 检验完成: 2 },
            shipment_report: { 出货完成: 1, 报告编制: 12, 审核签发: 8, 归档完成: 2 },
            quality_issue: { 异常发起: 1, 原因分析: 24, 措施确认: 18, 关闭完成: 6 },
            quality_issue_tech: { 异常分派: 2, 技术判定: 12, 判定输出: 4 },
            quality_issue_dev: { 异常分派: 2, '供应商/开发确认': 18, 确认输出: 6 },
            quality_issue_purch: { 异常分派: 2, 采购处理: 10, 处理完成: 4 },
            quality_issue_return: { 退货申请: 2, 退货拣配: 6, 退货出库: 4, 退货完成: 2 },
            inbound_timeliness: { 到货通知: 1, 收料: 4, 上架: 6, 入库完成: 2 },
            outbound_timeliness: { 出库单生成: 1, 拣货: 6, 复核: 4, 发货完成: 2 },
        };

        for (const mod of deliveryModules) {
            const stdMap = standardByModule[mod.key] ?? {};
            for (const step of mod.steps) {
                const std = stdMap[step] ?? 6;
                for (const handler of mod.handlers) {
                    const seed = `delivery|${mod.key}|${mod.dept}|${handler}|${step}`;
                    const rand = mulberry32(hashString(seed));

                    const deptFactor = 0.88 + ((hashString(mod.dept) % 19) / 100);
                    const handlerFactor = 0.84 + ((hashString(handler) % 29) / 100);
                    const stepFactor = 0.9 + ((hashString(step) % 23) / 100);
                    const volumeBase = 8 + rand() * 160;
                    const nodeCount = clampInt(volumeBase * deptFactor * stepFactor, 2, 420);

                    const perfBase = 0.72 + rand() * 1.05;
                    const avgHours = Math.max(0.08, Number((std * perfBase * handlerFactor).toFixed(2)));
                    const totalHours = Number((avgHours * nodeCount).toFixed(2));

                    const ratio = std > 0 ? avgHours / std : 1;
                    const baseExcellent = ratio <= 0.85 ? 0.62 : ratio <= 1 ? 0.42 : 0.22;
                    const baseGood = ratio <= 0.85 ? 0.30 : ratio <= 1 ? 0.45 : 0.35;
                    const excellent = clampInt(nodeCount * Math.max(0.05, baseExcellent + (rand() - 0.5) * 0.16), 0, nodeCount);
                    const good = clampInt(nodeCount * Math.max(0.05, baseGood + (rand() - 0.5) * 0.14), 0, nodeCount - excellent);
                    const poor = Math.max(0, nodeCount - excellent - good);

                    out.push({
                        moduleKey: mod.key,
                        moduleName: mod.name,
                        dept: mod.dept,
                        step,
                        handler,
                        nodeCount,
                        totalHours,
                        avgHours,
                        standardHours: std,
                        excellent,
                        good,
                        poor,
                    });
                }
            }
        }
        return out;
    }, [deliveryModules]);

    const deliverySeriesList = useMemo(() => {
        return currentDeliveryModule.handlers.map((handler) => ({ key: handler, label: handler }));
    }, [currentDeliveryModule.handlers]);

    const deliverySeriesVisible = useMemo(() => {
        const next: Record<string, boolean> = {};
        deliverySeriesList.forEach((s) => {
            const existing = deliveryHandlerVisible[s.key];
            next[s.key] = existing === undefined ? true : existing;
        });
        return next;
    }, [deliveryHandlerVisible, deliverySeriesList]);

    const deliveryFilteredRows = useMemo(() => {
        return deliveryRows.filter((r) => {
            if (r.moduleKey !== deliveryModuleKey) return false;
            if (deliveryHandlerFocus !== '全部处理人' && r.handler !== deliveryHandlerFocus) return false;
            if (deliverySeriesVisible[r.handler] === false) return false;
            return true;
        });
    }, [deliveryHandlerFocus, deliveryModuleKey, deliveryRows, deliverySeriesVisible]);

    const deliverySummary = useMemo(() => {
        const nodeCount = deliveryFilteredRows.reduce((a, r) => a + r.nodeCount, 0);
        const totalHours = deliveryFilteredRows.reduce((a, r) => a + r.totalHours, 0);
        const avgHours = nodeCount > 0 ? totalHours / nodeCount : 0;
        const stdWeighted = nodeCount > 0 ? deliveryFilteredRows.reduce((a, r) => a + r.standardHours * r.nodeCount, 0) / nodeCount : 0;
        const excellent = deliveryFilteredRows.reduce((a, r) => a + r.excellent, 0);
        const good = deliveryFilteredRows.reduce((a, r) => a + r.good, 0);
        return { nodeCount, totalHours, avgHours, stdHours: stdWeighted, excellent, good };
    }, [deliveryFilteredRows]);

    const deliveryMetricLabel = metricOptions.find((m) => m.key === deliveryMetric)?.label ?? '指标';

    const deliveryChartData = useMemo(() => {
        const steps = currentDeliveryModule.steps;
        return steps.map((step) => {
            const row: Record<string, any> = { step };
            deliverySeriesList.forEach((s) => {
                const match = deliveryRows.find((r) => r.moduleKey === deliveryModuleKey && r.step === step && r.handler === s.key);
                const value = (() => {
                    if (!match) return 0;
                    if (deliveryMetric === 'nodeCount') return match.nodeCount;
                    if (deliveryMetric === 'totalHours') return match.totalHours;
                    if (deliveryMetric === 'avgHours') return match.avgHours;
                    if (deliveryMetric === 'standardHours') return match.standardHours;
                    if (deliveryMetric === 'excellent') return match.excellent;
                    if (deliveryMetric === 'good') return match.good;
                    return 0;
                })();
                row[s.key] = value;
            });
            return row;
        });
    }, [currentDeliveryModule.steps, deliveryMetric, deliveryModuleKey, deliveryRows, deliverySeriesList]);

    const deliveryYTickFormatter = (v: any) =>
        deliveryMetric === 'totalHours' || deliveryMetric === 'avgHours' || deliveryMetric === 'standardHours' ? formatHours(Number(v)) : String(v);

    const deliverySeriesColors = useMemo(() => {
        const palette = ['#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];
        const out: Record<string, string> = {};
        deliverySeriesList.forEach((s) => {
            out[s.key] = palette[hashString(`delivery|${s.key}`) % palette.length];
        });
        return out;
    }, [deliverySeriesList]);

    const rows = useMemo<OpsRow[]>(() => {
        const standardHoursByStage: Record<string, number> = {
            '商机-提交': 1,
            '商机-转售前': 8,
            '商机-转办': 6,
            '商机-转销售': 3,
            '商机-转销售询价单': 4,
            '销售询价-待销售处理': 3,
            '销售询价-待采购处理': 8,
            '销售询价-待销售报价': 6,
            '销售询价-待技术处理': 10,
            '销售询价-已报价': 2,
            '销售询价-已取消': 1,
            '销售报价-提交': 1,
            '销售报价-审核通过': 6,
            '销售报价-转办': 4,
            '销售报价-审核驳回': 3,
        };

        const out: OpsRow[] = [];
        for (const { dept, role } of deptRolePairs) {
            const empKey = `${dept}||${role}`;
            const employees = employeesByDeptRole[empKey] ?? ['员工A'];
            for (const employee of employees) {
                for (const stage of stageOptions) {
                    const seed = `${dept}|${role}|${employee}|${stage}`;
                    const rand = mulberry32(hashString(seed));
                    const std = standardHoursByStage[stage] ?? 6;

                    const deptFactor = 0.85 + ((hashString(dept) % 29) / 100);
                    const roleFactor = 0.8 + ((hashString(role) % 37) / 100);
                    const employeeFactor = 0.84 + ((hashString(employee) % 31) / 100);
                    const stageFactor = 0.9 + ((hashString(stage) % 23) / 100);
                    const volumeBase = 8 + rand() * 140;
                    const nodeCount = clampInt(volumeBase * deptFactor * stageFactor * employeeFactor, 2, 260);

                    const perfBase = 0.75 + rand() * 0.95;
                    const avgHours = Math.max(0.15, Number((std * perfBase * roleFactor * (0.9 + employeeFactor / 10)).toFixed(2)));
                    const totalHours = Number((avgHours * nodeCount).toFixed(2));

                    const ratio = std > 0 ? avgHours / std : 1;
                    const baseExcellent = ratio <= 0.85 ? 0.6 : ratio <= 1 ? 0.4 : 0.22;
                    const baseGood = ratio <= 0.85 ? 0.32 : ratio <= 1 ? 0.46 : 0.34;
                    const excellent = clampInt(nodeCount * Math.max(0.05, baseExcellent + (rand() - 0.5) * 0.16), 0, nodeCount);
                    const good = clampInt(nodeCount * Math.max(0.05, baseGood + (rand() - 0.5) * 0.14), 0, nodeCount - excellent);
                    const poor = Math.max(0, nodeCount - excellent - good);

                    out.push({
                        dept,
                        role,
                        employee,
                        stage,
                        nodeCount,
                        totalHours,
                        avgHours,
                        standardHours: std,
                        excellent,
                        good,
                        poor,
                    });
                }
            }
        }
        return out;
    }, [deptRolePairs, employeesByDeptRole, stageOptions]);

    const showEmployees = selectedEmployee !== employeeModeNone;

    const filteredRows = useMemo(() => {
        const base = rows.filter((r) => {
            if (selectedDept !== '全部部门' && r.dept !== selectedDept) return false;
            if (selectedRole !== '全部岗位' && r.role !== selectedRole) return false;
            if (selectedEmployee !== employeeModeNone && selectedEmployee !== employeeModeAll && r.employee !== selectedEmployee) return false;
            return true;
        });

        if (selectedEmployee !== employeeModeNone) return base;

        const map: Record<string, OpsRow> = {};
        base.forEach((r) => {
            const key = `${r.stage}||${r.dept}||${r.role}`;
            const cur = map[key];
            if (!cur) {
                map[key] = {
                    dept: r.dept,
                    role: r.role,
                    employee: '',
                    stage: r.stage,
                    nodeCount: r.nodeCount,
                    totalHours: r.totalHours,
                    avgHours: r.avgHours,
                    standardHours: r.standardHours,
                    excellent: r.excellent,
                    good: r.good,
                    poor: r.poor,
                };
                return;
            }
            cur.nodeCount += r.nodeCount;
            cur.totalHours = Number((cur.totalHours + r.totalHours).toFixed(2));
            cur.excellent += r.excellent;
            cur.good += r.good;
            cur.poor += r.poor;
            const totalCount = cur.nodeCount;
            cur.avgHours = totalCount > 0 ? Number((cur.totalHours / totalCount).toFixed(2)) : 0;
            cur.standardHours = r.standardHours;
        });
        return Object.values(map);
    }, [employeeModeAll, employeeModeNone, rows, selectedDept, selectedEmployee, selectedRole]);

    const matrixMaxMetric = useMemo(() => {
        if (filteredRows.length === 0) return 0;
        return filteredRows.reduce((max, r) => {
            const v =
                selectedMetric === 'standardHours'
                    ? getEffectiveStd('matrix', r.stage, r.role, r.standardHours)
                    : getMetricValueFromRow(r, selectedMetric);
            return Math.max(max, v);
        }, 0);
    }, [filteredRows, selectedMetric, standardOverrides]);

    const matrixCellMap = useMemo(() => {
        const map: Record<string, OpsRow[]> = {};
        filteredRows.forEach((r) => {
            const key = `${r.stage}||${r.dept}`;
            if (!map[key]) map[key] = [];
            map[key].push(r);
        });
        Object.keys(map).forEach((k) => {
            map[k] = map[k].slice().sort((a, b) => {
                if (a.role !== b.role) return a.role.localeCompare(b.role, 'zh');
                if (!showEmployees) return 0;
                return a.employee.localeCompare(b.employee, 'zh');
            });
        });
        return map;
    }, [filteredRows, showEmployees]);

    type QuoteDeptScope = 'sales' | readonly string[];
    type QuoteTreeNode = {
        id: string;
        label: string;
        stages?: string[];
        deptScope?: QuoteDeptScope;
        children?: QuoteTreeNode[];
    };

    const quoteDeptAllowed = (dept: string, deptScope: QuoteDeptScope) => {
        if (deptScope === 'sales') return matrixDeptGroups.salesTeam.includes(dept);
        return (deptScope as readonly string[]).includes(dept);
    };

    const quoteTree = useMemo<QuoteTreeNode>(() => {
        const quoteStages = stageOptions.filter((s) => s.startsWith('销售报价-'));
        return {
            id: 'all',
            label: '合计',
            children: [
                {
                    id: 'oppty_total',
                    label: '商机处理时效',
                    children: [
                        {
                            id: 'oppty_sales',
                            label: '商机-销售处理时效',
                            stages: ['商机-提交', '商机-转售前', '商机-转销售', '商机-转销售询价单'],
                            deptScope: 'sales',
                        },
                        {
                            id: 'oppty_tech',
                            label: '商机-技术处理时效',
                            stages: ['商机-转办'],
                            deptScope: ['技术部'],
                        },
                    ],
                },
                {
                    id: 'inquiry_total',
                    label: '询价处理时效',
                    children: [
                        {
                            id: 'inquiry_tech',
                            label: '询价-技术处理时效',
                            stages: ['销售询价-待技术处理'],
                            deptScope: ['技术部'],
                        },
                        {
                            id: 'inquiry_sales',
                            label: '询价-销售处理时效',
                            stages: ['销售询价-待销售处理', '销售询价-待销售报价', '销售询价-已报价', '销售询价-已取消'],
                            deptScope: ['订单管理部'],
                        },
                        {
                            id: 'inquiry_proc',
                            label: '询价-采购处理时效',
                            stages: ['销售询价-待采购处理'],
                            deptScope: ['采购部'],
                        },
                    ],
                },
                {
                    id: 'quote_total',
                    label: '报价处理时效',
                    stages: quoteStages,
                    deptScope: ['订单管理部'],
                },
            ],
        };
    }, [stageOptions]);

    const quoteExpandedDefault = useMemo(() => ({ all: true, oppty_total: true, inquiry_total: true }), []);
    const [quoteExpanded, setQuoteExpanded] = useState<Record<string, boolean>>(quoteExpandedDefault);

    const quoteNodeRows = useMemo(() => {
        const mergeRows = (rows: OpsRow[], stageLabel: string): OpsRow[] => {
            const grouped: Record<string, { base: OpsRow; stdWeighted: number }> = {};
            rows.forEach((r) => {
                const key = `${r.dept}||${r.role}||${r.employee}`;
                const cur = grouped[key];
                if (!cur) {
                    grouped[key] = {
                        base: {
                            dept: r.dept,
                            role: r.role,
                            employee: r.employee,
                            stage: stageLabel,
                            nodeCount: r.nodeCount,
                            totalHours: r.totalHours,
                            avgHours: r.avgHours,
                            standardHours: r.standardHours,
                            excellent: r.excellent,
                            good: r.good,
                            poor: r.poor,
                        },
                        stdWeighted: r.standardHours * r.nodeCount,
                    };
                    return;
                }
                cur.base.nodeCount += r.nodeCount;
                cur.base.totalHours = Number((cur.base.totalHours + r.totalHours).toFixed(2));
                cur.base.excellent += r.excellent;
                cur.base.good += r.good;
                cur.base.poor += r.poor;
                cur.stdWeighted += r.standardHours * r.nodeCount;
            });
            return Object.values(grouped).map(({ base, stdWeighted }) => {
                const nCount = base.nodeCount;
                base.avgHours = nCount > 0 ? Number((base.totalHours / nCount).toFixed(2)) : 0;
                base.standardHours = nCount > 0 ? Number((stdWeighted / nCount).toFixed(2)) : 0;
                return base;
            });
        };

        const rowsByNode: Record<string, OpsRow[]> = {};

        const computeNode = (node: QuoteTreeNode): OpsRow[] => {
            if (node.children && node.children.length > 0) {
                const childRows = node.children.flatMap((c) => computeNode(c));
                const merged = mergeRows(childRows, node.label);
                rowsByNode[node.id] = merged;
                return merged;
            }

            const stages = node.stages ?? [];
            const deptScope = node.deptScope;
            const baseRows = filteredRows.filter((r) => {
                if (!stages.includes(r.stage)) return false;
                if (!deptScope) return true;
                if (!quoteDeptAllowed(r.dept, deptScope)) return false;
                return true;
            });
            const merged = mergeRows(baseRows, node.label);
            rowsByNode[node.id] = merged;
            return merged;
        };

        computeNode(quoteTree);
        return rowsByNode;
    }, [filteredRows, quoteTree]);

    const quoteCellMapByNode = useMemo(() => {
        const map: Record<string, Record<string, OpsRow[]>> = {};
        Object.entries(quoteNodeRows).forEach(([nodeId, rows]) => {
            const byDept: Record<string, OpsRow[]> = {};
            rows.forEach((r) => {
                if (!byDept[r.dept]) byDept[r.dept] = [];
                byDept[r.dept].push(r);
            });
            Object.keys(byDept).forEach((dept) => {
                byDept[dept] = byDept[dept].slice().sort((a, b) => {
                    if (a.role !== b.role) return a.role.localeCompare(b.role, 'zh');
                    if (!showEmployees) return 0;
                    return a.employee.localeCompare(b.employee, 'zh');
                });
            });
            map[nodeId] = byDept;
        });
        return map;
    }, [quoteNodeRows, showEmployees]);

    const quoteRowMaxByNode = useMemo(() => {
        const out: Record<string, number> = {};
        Object.entries(quoteNodeRows).forEach(([nodeId, rows]) => {
            out[nodeId] = rows.reduce((max, r) => {
                const v =
                    selectedMetric === 'standardHours'
                        ? getEffectiveStd('quote', nodeId, r.role, r.standardHours)
                        : getMetricValueFromRow(r, selectedMetric);
                return Math.max(max, v);
            }, 0);
        });
        return out;
    }, [quoteNodeRows, selectedMetric, standardOverrides]);

    const quoteVisibleNodes = useMemo(() => {
        const out: Array<{ id: string; label: string; depth: number; hasChildren: boolean }> = [];
        const walk = (node: QuoteTreeNode, depth: number) => {
            const hasChildren = Boolean(node.children && node.children.length > 0);
            out.push({ id: node.id, label: node.label, depth, hasChildren });
            if (!hasChildren) return;
            if (quoteExpanded[node.id] === false) return;
            node.children!.forEach((c) => walk(c, depth + 1));
        };
        walk(quoteTree, 0);
        return out;
    }, [quoteExpanded, quoteTree]);

    const materialHandlerOptions = useMemo(() => {
        const all = Array.from(new Set(materialRows.map((r) => r.handler)));
        return [handlerModeNone, handlerModeAll, ...all];
    }, [handlerModeAll, handlerModeNone, materialRows]);
    const deliveryHandlerOptions = useMemo(() => {
        const all = Array.from(new Set(deliveryRows.map((r) => r.handler)));
        return [handlerModeNone, handlerModeAll, ...all];
    }, [deliveryRows, handlerModeAll, handlerModeNone]);
    const showMaterialHandlers = materialHandlerFocus !== handlerModeNone;
    const showDeliveryHandlers = deliveryHandlerFocus !== handlerModeNone;

    const materialTree = useMemo<QuoteTreeNode>(
        () => ({
            id: 'material_all',
            label: '建料时效',
            children: [
                { id: 'material_edoms', label: '建料时效（E-DOMS）', stages: ['edoms'], deptScope: ['技术部'] as const },
                { id: 'material_base', label: '基础信息时效', stages: ['base_info'], deptScope: ['技术部'] as const },
                { id: 'material_drawing', label: '受控图纸时效', stages: ['controlled_drawing'], deptScope: ['技术部'] as const },
                { id: 'material_qc', label: '质检项目时效', stages: ['qc_item'], deptScope: ['质量部'] as const },
                { id: 'material_pack', label: '包装信息时效', stages: ['packaging_info'], deptScope: ['仓储部'] as const },
            ],
        }),
        []
    );
    const deliveryTree = useMemo<QuoteTreeNode>(
        () => ({
            id: 'delivery_all',
            label: '产品交付时效',
            children: [
                { id: 'delivery_main', label: '产品交付总时效', stages: ['product_delivery'], deptScope: ['订单管理部'] as const },
                {
                    id: 'delivery_po',
                    label: '采购订单交付时效',
                    children: [
                        { id: 'delivery_po_order', label: '采购订单下单时效', stages: ['po_ordering'], deptScope: ['订单管理部'] as const },
                        { id: 'delivery_po_reply', label: '采购订单交期回复时效', stages: ['po_leadtime_reply'], deptScope: ['订单管理部'] as const },
                    ],
                },
                {
                    id: 'delivery_qc',
                    label: '质检时效',
                    children: [{ id: 'delivery_ship_report', label: '质量出货报告分析', stages: ['shipment_report'], deptScope: ['质量部'] as const }],
                },
                {
                    id: 'delivery_issue',
                    label: '品质异常处理时效',
                    children: [
                        { id: 'delivery_issue_tech', label: '技术判定时效', stages: ['quality_issue_tech'], deptScope: ['技术部'] as const },
                        { id: 'delivery_issue_dev', label: '开发确认时效', stages: ['quality_issue_dev'], deptScope: ['采购部'] as const },
                        { id: 'delivery_issue_purch', label: '采购处理时效', stages: ['quality_issue_purch'], deptScope: ['订单管理部'] as const },
                        { id: 'delivery_issue_return', label: '仓库退货时效', stages: ['quality_issue_return'], deptScope: ['仓储部'] as const },
                    ],
                },
            ],
        }),
        []
    );

    const buildNodeRows = (
        rawRows: Array<{ moduleKey: string; dept: string; handler: string; nodeCount: number; totalHours: number; avgHours: number; standardHours: number; excellent: number; good: number; poor: number }>,
        tree: QuoteTreeNode,
        showHandlers: boolean,
        handlerFocus: string
    ) => {
        const scopedRows = rawRows.filter((r) => {
            if (handlerFocus === handlerModeNone || handlerFocus === handlerModeAll) return true;
            return r.handler === handlerFocus;
        });
        const mergeRows = (rows: typeof scopedRows, stageLabel: string): OpsRow[] => {
            const grouped: Record<string, { base: OpsRow; stdWeighted: number }> = {};
            rows.forEach((r) => {
                const key = showHandlers ? `${r.dept}||${r.handler}` : `${r.dept}`;
                const cur = grouped[key];
                if (!cur) {
                    grouped[key] = {
                        base: {
                            dept: r.dept,
                            role: showHandlers ? r.handler : '汇总',
                            employee: '',
                            stage: stageLabel,
                            nodeCount: r.nodeCount,
                            totalHours: r.totalHours,
                            avgHours: r.avgHours,
                            standardHours: r.standardHours,
                            excellent: r.excellent,
                            good: r.good,
                            poor: r.poor,
                        },
                        stdWeighted: r.standardHours * r.nodeCount,
                    };
                    return;
                }
                cur.base.nodeCount += r.nodeCount;
                cur.base.totalHours = Number((cur.base.totalHours + r.totalHours).toFixed(2));
                cur.base.excellent += r.excellent;
                cur.base.good += r.good;
                cur.base.poor += r.poor;
                cur.stdWeighted += r.standardHours * r.nodeCount;
            });
            return Object.values(grouped).map(({ base, stdWeighted }) => {
                const nCount = base.nodeCount;
                base.avgHours = nCount > 0 ? Number((base.totalHours / nCount).toFixed(2)) : 0;
                base.standardHours = nCount > 0 ? Number((stdWeighted / nCount).toFixed(2)) : 0;
                return base;
            });
        };

        const rowsByNode: Record<string, OpsRow[]> = {};
        const walk = (node: QuoteTreeNode): OpsRow[] => {
            if (node.children && node.children.length > 0) {
                const cRows = node.children.flatMap((c) => walk(c));
                const merged = mergeRows(
                    cRows.map((r) => ({ moduleKey: '', dept: r.dept, handler: r.role, nodeCount: r.nodeCount, totalHours: r.totalHours, avgHours: r.avgHours, standardHours: r.standardHours, excellent: r.excellent, good: r.good, poor: r.poor })),
                    node.label
                );
                rowsByNode[node.id] = merged;
                return merged;
            }
            const moduleKeys = node.stages ?? [];
            const deptScope = node.deptScope;
            const leafRows = scopedRows.filter((r) => {
                if (!moduleKeys.includes(r.moduleKey)) return false;
                if (!deptScope) return true;
                if (deptScope === 'sales') return matrixDeptGroups.salesTeam.includes(r.dept);
                return (deptScope as readonly string[]).includes(r.dept);
            });
            const merged = mergeRows(leafRows, node.label);
            rowsByNode[node.id] = merged;
            return merged;
        };
        walk(tree);

        const cellMap: Record<string, Record<string, OpsRow[]>> = {};
        const rowMax: Record<string, number> = {};
        Object.entries(rowsByNode).forEach(([nodeId, rows]) => {
            const byDept: Record<string, OpsRow[]> = {};
            rows.forEach((r) => {
                if (!byDept[r.dept]) byDept[r.dept] = [];
                byDept[r.dept].push(r);
            });
            Object.keys(byDept).forEach((dept) => {
                byDept[dept] = byDept[dept].slice().sort((a, b) => a.role.localeCompare(b.role, 'zh'));
            });
            cellMap[nodeId] = byDept;
            rowMax[nodeId] = rows.reduce((max, r) => Math.max(max, getMetricValueFromRow(r, selectedMetric)), 0);
        });
        return { rowsByNode, cellMap, rowMax };
    };

    const materialTreeData = useMemo(
        () =>
            buildNodeRows(
                materialRows.map((r) => ({ moduleKey: r.moduleKey, dept: r.dept, handler: r.handler, nodeCount: r.nodeCount, totalHours: r.totalHours, avgHours: r.avgHours, standardHours: r.standardHours, excellent: r.excellent, good: r.good, poor: r.poor })),
                materialTree,
                showMaterialHandlers,
                materialHandlerFocus
            ),
        [materialRows, materialTree, showMaterialHandlers, materialHandlerFocus, selectedMetric]
    );
    const deliveryTreeData = useMemo(
        () =>
            buildNodeRows(
                deliveryRows.map((r) => ({ moduleKey: r.moduleKey, dept: r.dept, handler: r.handler, nodeCount: r.nodeCount, totalHours: r.totalHours, avgHours: r.avgHours, standardHours: r.standardHours, excellent: r.excellent, good: r.good, poor: r.poor })),
                deliveryTree,
                showDeliveryHandlers,
                deliveryHandlerFocus
            ),
        [deliveryRows, deliveryTree, showDeliveryHandlers, deliveryHandlerFocus, selectedMetric]
    );

    const materialRowMaxByNode = useMemo(() => {
        const out: Record<string, number> = {};
        Object.entries(materialTreeData.rowsByNode).forEach(([nodeId, rows]) => {
            out[nodeId] = rows.reduce((max, r) => {
                const v =
                    selectedMetric === 'standardHours'
                        ? getEffectiveStd('material', nodeId, r.role, r.standardHours)
                        : getMetricValueFromRow(r, selectedMetric);
                return Math.max(max, v);
            }, 0);
        });
        return out;
    }, [materialTreeData, selectedMetric, standardOverrides]);

    const deliveryRowMaxByNode = useMemo(() => {
        const out: Record<string, number> = {};
        Object.entries(deliveryTreeData.rowsByNode).forEach(([nodeId, rows]) => {
            out[nodeId] = rows.reduce((max, r) => {
                const v =
                    selectedMetric === 'standardHours'
                        ? getEffectiveStd('delivery', nodeId, r.role, r.standardHours)
                        : getMetricValueFromRow(r, selectedMetric);
                return Math.max(max, v);
            }, 0);
        });
        return out;
    }, [deliveryTreeData, selectedMetric, standardOverrides]);

    const stdPanelLabel: Record<StandardPanelKey, string> = useMemo(
        () => ({
            quote: '销售询报价时效',
            material: '建料时效',
            delivery: '产品交付时效',
            matrix: '询报价节点时效',
        }),
        []
    );

    const quoteNodeOptionsAll = useMemo(() => {
        const out: Array<{ key: string; label: string }> = [];
        const walk = (n: QuoteTreeNode) => {
            out.push({ key: n.id, label: n.label });
            n.children?.forEach(walk);
        };
        walk(quoteTree);
        return out;
    }, [quoteTree]);

    const materialNodeOptionsAll = useMemo(() => {
        const out: Array<{ key: string; label: string }> = [];
        const walk = (n: QuoteTreeNode) => {
            out.push({ key: n.id, label: n.label });
            n.children?.forEach(walk);
        };
        walk(materialTree);
        return out;
    }, [materialTree]);

    const deliveryNodeOptionsAll = useMemo(() => {
        const out: Array<{ key: string; label: string }> = [];
        const walk = (n: QuoteTreeNode) => {
            out.push({ key: n.id, label: n.label });
            n.children?.forEach(walk);
        };
        walk(deliveryTree);
        return out;
    }, [deliveryTree]);

    const matrixNodeOptionsAll = useMemo(
        () =>
            stageOptions.map((s) => ({
                key: s,
                label: s,
            })),
        [stageOptions]
    );

    const quoteRoleOptionsAll = useMemo(
        () => Array.from(new Set(deptRolePairs.map((p) => p.role))).sort((a, b) => a.localeCompare(b, 'zh')),
        [deptRolePairs]
    );
    const matrixRoleOptionsAll = quoteRoleOptionsAll;

    const materialRoleOptionsAll = useMemo(() => {
        const handlers = Array.from(new Set(materialRows.map((r) => r.handler))).sort((a, b) => a.localeCompare(b, 'zh'));
        return ['汇总', ...handlers];
    }, [materialRows]);

    const deliveryRoleOptionsAll = useMemo(() => {
        const handlers = Array.from(new Set(deliveryRows.map((r) => r.handler))).sort((a, b) => a.localeCompare(b, 'zh'));
        return ['汇总', ...handlers];
    }, [deliveryRows]);

    const stdNodeOptionsByPanel: Record<StandardPanelKey, Array<{ key: string; label: string }>> = useMemo(
        () => ({
            quote: quoteNodeOptionsAll,
            material: materialNodeOptionsAll,
            delivery: deliveryNodeOptionsAll,
            matrix: matrixNodeOptionsAll,
        }),
        [deliveryNodeOptionsAll, materialNodeOptionsAll, matrixNodeOptionsAll, quoteNodeOptionsAll]
    );

    const stdRoleOptionsByPanel: Record<StandardPanelKey, string[]> = useMemo(
        () => ({
            quote: quoteRoleOptionsAll,
            material: materialRoleOptionsAll,
            delivery: deliveryRoleOptionsAll,
            matrix: matrixRoleOptionsAll,
        }),
        [deliveryRoleOptionsAll, materialRoleOptionsAll, matrixRoleOptionsAll, quoteRoleOptionsAll]
    );

    const stdNodeLabelByPanel: Record<StandardPanelKey, Record<string, string>> = useMemo(() => {
        const build = (items: Array<{ key: string; label: string }>) => {
            const m: Record<string, string> = {};
            items.forEach((x) => {
                m[x.key] = x.label;
            });
            return m;
        };
        return {
            quote: build(quoteNodeOptionsAll),
            material: build(materialNodeOptionsAll),
            delivery: build(deliveryNodeOptionsAll),
            matrix: build(matrixNodeOptionsAll),
        };
    }, [deliveryNodeOptionsAll, materialNodeOptionsAll, matrixNodeOptionsAll, quoteNodeOptionsAll]);

    const [stdEditor, setStdEditor] = useState<{
        open: boolean;
        panel: StandardPanelKey;
        nodeKey: string;
        role: string;
        hours: string;
    }>(() => ({
        open: false,
        panel: 'quote',
        nodeKey: '',
        role: '',
        hours: '',
    }));

    const openStdEditor = (panel: StandardPanelKey) => {
        const nodes = stdNodeOptionsByPanel[panel];
        const roles = stdRoleOptionsByPanel[panel];
        const nodeKey = nodes[0]?.key ?? '';
        const role = roles[0] ?? '';
        const existing = nodeKey && role ? standardOverrides[panel]?.[nodeKey]?.[role] : undefined;
        setStdEditor({
            open: true,
            panel,
            nodeKey,
            role,
            hours: typeof existing === 'number' && Number.isFinite(existing) ? String(existing) : '',
        });
    };

    const stdEditorCurrentBaseStd = useMemo(() => {
        if (!stdEditor.open) return undefined;
        const { panel, nodeKey, role } = stdEditor;
        if (!nodeKey || !role) return undefined;
        if (panel === 'quote') {
            const rows = quoteNodeRows[nodeKey] ?? [];
            return rows.find((r) => r.role === role)?.standardHours;
        }
        if (panel === 'material') {
            const rows = materialTreeData.rowsByNode[nodeKey] ?? [];
            return rows.find((r) => r.role === role)?.standardHours;
        }
        if (panel === 'delivery') {
            const rows = deliveryTreeData.rowsByNode[nodeKey] ?? [];
            return rows.find((r) => r.role === role)?.standardHours;
        }
        const row = filteredRows.find((r) => r.stage === nodeKey && r.role === role);
        return row?.standardHours;
    }, [deliveryTreeData, filteredRows, materialTreeData, quoteNodeRows, stdEditor]);

    const [materialExpanded, setMaterialExpanded] = useState<Record<string, boolean>>({ material_all: true });
    const [deliveryExpanded, setDeliveryExpanded] = useState<Record<string, boolean>>({ delivery_all: true, delivery_po: true, delivery_qc: true, delivery_issue: true });

    const buildVisibleTreeNodes = (tree: QuoteTreeNode, expanded: Record<string, boolean>) => {
        const out: Array<{ id: string; label: string; depth: number; hasChildren: boolean }> = [];
        const walk = (n: QuoteTreeNode, depth: number) => {
            const hasChildren = Boolean(n.children && n.children.length > 0);
            out.push({ id: n.id, label: n.label, depth, hasChildren });
            if (!hasChildren) return;
            if (expanded[n.id] === false) return;
            n.children!.forEach((c) => walk(c, depth + 1));
        };
        walk(tree, 0);
        return out;
    };
    const materialVisibleNodes = useMemo(() => buildVisibleTreeNodes(materialTree, materialExpanded), [materialTree, materialExpanded]);
    const deliveryVisibleNodes = useMemo(() => buildVisibleTreeNodes(deliveryTree, deliveryExpanded), [deliveryTree, deliveryExpanded]);

    const summary = useMemo(() => {
        const nodeCount = filteredRows.reduce((a, r) => a + r.nodeCount, 0);
        const totalHours = filteredRows.reduce((a, r) => a + r.totalHours, 0);
        const avgHours = nodeCount > 0 ? totalHours / nodeCount : 0;
        const stdWeighted = nodeCount > 0 ? filteredRows.reduce((a, r) => a + r.standardHours * r.nodeCount, 0) / nodeCount : 0;
        const excellent = filteredRows.reduce((a, r) => a + r.excellent, 0);
        const good = filteredRows.reduce((a, r) => a + r.good, 0);
        return { nodeCount, totalHours, avgHours, stdHours: stdWeighted, excellent, good };
    }, [filteredRows]);

    const series = useMemo(() => {
        const pairs = seriesList.filter((p) => {
            if (selectedDept !== '全部部门' && p.dept !== selectedDept) return false;
            if (selectedRole !== '全部岗位' && p.role !== selectedRole) return false;
            if (seriesVisible[p.key] === false) return false;
            return true;
        });

        return pairs.map((p) => {
            const jitterSeed = hashString(`${p.dept}|${p.role}`);
            const jitter = ((jitterSeed % 1000) / 1000 - 0.5) * 0.7;
            const data = stageOptions.map((stage, i) => {
                const r = rows.find((x) => x.dept === p.dept && x.role === p.role && x.stage === stage);
                if (!r) {
                    return {
                        stage,
                        x: i + jitter,
                        value: 0,
                        dept: p.dept,
                        role: p.role,
                        nodeCount: 0,
                        totalHours: 0,
                        avgHours: 0,
                        standardHours: 0,
                        excellent: 0,
                        good: 0,
                    };
                }
                const value =
                    selectedMetric === 'nodeCount'
                        ? r.nodeCount
                        : selectedMetric === 'totalHours'
                        ? r.totalHours
                        : selectedMetric === 'avgHours'
                        ? r.avgHours
                        : selectedMetric === 'standardHours'
                        ? r.standardHours
                        : selectedMetric === 'excellent'
                        ? r.excellent
                        : r.good;
                return {
                    stage,
                    x: i + jitter,
                    value,
                    dept: r.dept,
                    role: r.role,
                    nodeCount: r.nodeCount,
                    totalHours: r.totalHours,
                    avgHours: r.avgHours,
                    standardHours: r.standardHours,
                    excellent: r.excellent,
                    good: r.good,
                };
            });
            return { key: p.key, dept: p.dept, role: p.role, data };
        });
    }, [rows, selectedDept, selectedMetric, selectedRole, seriesList, seriesVisible, stageOptions]);

    const metricLabel = metricOptions.find((m) => m.key === selectedMetric)?.label ?? '指标';
    const yTickFormatter = (v: any) => (selectedMetric === 'totalHours' || selectedMetric === 'avgHours' || selectedMetric === 'standardHours' ? formatHours(Number(v)) : String(v));

    const seriesColors = useMemo(() => {
        const palette = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#a855f7', '#84cc16', '#f97316', '#0ea5e9', '#64748b', '#db2777', '#22c55e'];
        const out: Record<string, string> = {};
        seriesList.forEach((s) => {
            out[s.key] = palette[hashString(s.key) % palette.length];
        });
        return out;
    }, [seriesList]);

    const tooltipContent = ({ active, payload }: any) => {
        if (!active || !payload || payload.length === 0) return null;
        const p = payload[0]?.payload;
        if (!p) return null;

        const metricValue =
            selectedMetric === 'totalHours' || selectedMetric === 'avgHours' || selectedMetric === 'standardHours'
                ? formatHours(Number(p.value))
                : String(p.value);

        return (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-md px-3 py-2">
                <div className="text-xs font-black text-gray-900 dark:text-gray-100">{p.stage}</div>
                <div className="text-[11px] font-bold text-gray-500">{`${p.dept} · ${p.role}`}</div>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                    <div className="font-bold text-gray-600 dark:text-gray-300">{metricLabel}</div>
                    <div className="font-black text-indigo-600 dark:text-indigo-400 text-right">{metricValue}</div>

                    <div className="font-bold text-gray-600 dark:text-gray-300">节点数量</div>
                    <div className="font-black text-gray-900 dark:text-gray-100 text-right">{p.nodeCount}</div>

                    <div className="font-bold text-gray-600 dark:text-gray-300">总时长</div>
                    <div className="font-black text-gray-900 dark:text-gray-100 text-right">{formatHours(Number(p.totalHours))}</div>

                    <div className="font-bold text-gray-600 dark:text-gray-300">平均时长</div>
                    <div className="font-black text-gray-900 dark:text-gray-100 text-right">{formatHours(Number(p.avgHours))}</div>

                    <div className="font-bold text-gray-600 dark:text-gray-300">标准时长</div>
                    <div className="font-black text-gray-900 dark:text-gray-100 text-right">{formatHours(Number(p.standardHours))}</div>

                    <div className="font-bold text-emerald-700 dark:text-emerald-400">优</div>
                    <div className="font-black text-emerald-700 dark:text-emerald-400 text-right">{p.excellent}</div>

                    <div className="font-bold text-blue-700 dark:text-blue-400">良</div>
                    <div className="font-black text-blue-700 dark:text-blue-400 text-right">{p.good}</div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className={CARD_STYLE}>
                <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3 flex-wrap mb-4">
                    <div>
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-indigo-600 rounded-full"></span>
                            销售询报价时效
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-1">流程与节点位：商机/询价/报价处理时效（按部门展示，同部门下按岗位/员工展示）</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                        <span className="text-[11px] font-bold text-gray-500 pl-1">部门:</span>
                        <select
                            value={selectedDept}
                            onChange={(e) => {
                                setSelectedDept(e.target.value);
                                setSelectedRole('全部岗位');
                                setSelectedEmployee(employeeModeNone);
                            }}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {departments.map((d) => (
                                <option key={d} value={d}>
                                    {d}
                                </option>
                            ))}
                        </select>
                        <span className="text-[11px] font-bold text-gray-500 pl-1">岗位:</span>
                        <select
                            value={selectedRole}
                            onChange={(e) => {
                                setSelectedRole(e.target.value);
                                setSelectedEmployee(employeeModeNone);
                            }}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                        <span className="text-[11px] font-bold text-gray-500 pl-1">员工:</span>
                        <select
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {employeeOptions.map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <span className="text-[11px] font-bold text-gray-500 pl-1">指标:</span>
                        <select
                            value={selectedMetric}
                            onChange={(e) => setSelectedMetric(e.target.value as MetricKey)}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {metricOptions.map((m) => (
                                <option key={m.key} value={m.key}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => openStdEditor('quote')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-1 rounded-lg shadow-sm"
                        >
                            标准时间设置
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-indigo-500 rounded-full"></span>
                            节点数量
                        </div>
                        <div className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{summary.nodeCount}</div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-emerald-500 rounded-full"></span>
                            总时长
                        </div>
                        <div className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{formatHours(summary.totalHours)}</div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-purple-500 rounded-full"></span>
                            平均时长
                        </div>
                        <div className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{formatHours(summary.avgHours)}</div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-slate-400 rounded-full"></span>
                            标准时长
                        </div>
                        <div className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{formatHours(summary.stdHours)}</div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-rose-500 rounded-full"></span>
                            优/良
                        </div>
                        <div className="mt-2 flex items-end gap-3">
                            <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">优 {summary.excellent}</div>
                            <div className="text-sm font-black text-blue-600 dark:text-blue-400">良 {summary.good}</div>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-x-auto border border-gray-100 dark:border-gray-700 rounded-xl">
                    <table className="min-w-max text-[11px]">
                        <thead className="bg-gray-50 dark:bg-gray-800/70">
                            <tr>
                                <th
                                    rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                    className="sticky left-0 z-30 w-32 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70"
                                >
                                    流程
                                </th>
                                <th
                                    rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                    className="sticky left-32 z-30 w-44 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70"
                                >
                                    节点位
                                </th>
                                {matrixDeptGroups.salesTeam.length > 0 && (
                                    <th
                                        colSpan={matrixDeptGroups.salesTeam.length}
                                        className="px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                    >
                                        销售团队
                                    </th>
                                )}
                                {matrixDeptGroups.remaining.map((dept) => (
                                    <th
                                        key={dept}
                                        rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                        className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                    >
                                        {dept === '大客户销售部' ? '大客户部' : dept}
                                    </th>
                                ))}
                            </tr>
                            {matrixDeptGroups.salesTeam.length > 0 && (
                                <tr>
                                    {matrixDeptGroups.salesTeam.map((dept) => (
                                        <th
                                            key={dept}
                                            className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                        >
                                            {dept === '大客户销售部' ? '大客户部' : dept}
                                        </th>
                                    ))}
                                </tr>
                            )}
                        </thead>
                        <tbody>
                            {quoteVisibleNodes.map((n, idx) => (
                                <tr
                                    key={n.id}
                                    className={`border-t border-gray-100 dark:border-gray-800 ${n.hasChildren ? 'bg-gray-50/60 dark:bg-gray-800/40' : ''}`}
                                >
                                    {idx === 0 && (
                                        <td
                                            rowSpan={quoteVisibleNodes.length}
                                            className="sticky left-0 z-20 px-3 py-2 align-top text-[11px] font-black text-gray-800 dark:text-gray-100 bg-gray-50 dark:bg-gray-800/60 border-r border-gray-100 dark:border-gray-700"
                                        >
                                            销售询报价时效
                                        </td>
                                    )}
                                    <td className="sticky left-32 z-20 px-3 py-2 align-top bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-2" style={{ paddingLeft: `${n.depth * 14}px` }}>
                                            {n.hasChildren ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setQuoteExpanded((prev) => ({ ...prev, [n.id]: !(prev[n.id] ?? true) }))}
                                                    className="w-5 h-5 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-[12px] font-black text-gray-700 dark:text-gray-200 flex items-center justify-center"
                                                >
                                                    {quoteExpanded[n.id] === false ? '+' : '−'}
                                                </button>
                                            ) : (
                                                <div className="w-5 h-5"></div>
                                            )}
                                            <div className={`${n.hasChildren ? 'font-black' : 'font-bold'} text-[11px] text-gray-700 dark:text-gray-100`}>
                                                {n.label}
                                            </div>
                                        </div>
                                    </td>
                                    {matrixDeptGroups.ordered.map((dept) => {
                                        const items = quoteCellMapByNode[n.id]?.[dept] ?? [];
                                        if (!items.length) {
                                            return (
                                                <td
                                                    key={dept}
                                                    className="min-w-[280px] px-3 py-2 align-top text-center text-[10px] text-gray-300 dark:text-gray-600"
                                                >
                                                    -
                                                </td>
                                            );
                                        }
                                        const rowMax = quoteRowMaxByNode[n.id] ?? 0;
                                        return (
                                            <td key={dept} className="min-w-[280px] px-3 py-2 align-top">
                                                <div className="space-y-1.5">
                                                    {items.map((r) => {
                                                        const effectiveStd = getEffectiveStd('quote', n.id, r.role, r.standardHours);
                                                        const value =
                                                            selectedMetric === 'standardHours' ? effectiveStd : getMetricValueFromRow(r, selectedMetric);
                                                        const widthPct = rowMax > 0 ? Math.max(18, (value / rowMax) * 95) : 0;
                                                        const stdPct = rowMax > 0 ? Math.max(0, Math.min(95, (effectiveStd / rowMax) * 95)) : 0;
                                                        const isOverStd = Number.isFinite(effectiveStd) && r.avgHours > effectiveStd;
                                                        const display =
                                                            selectedMetric === 'totalHours' ||
                                                            selectedMetric === 'avgHours' ||
                                                            selectedMetric === 'standardHours'
                                                                ? formatHours(value)
                                                                : String(value);
                                                        const colorKey = `${r.dept}-${r.role}`;
                                                        const barColor = seriesColors[colorKey] ?? '#6366f1';
                                                        return (
                                                            <div key={`${r.dept}-${r.role}-${r.employee}`} className="flex items-center gap-1.5">
                                                                {showEmployees ? (
                                                                    <div className="w-24 leading-tight">
                                                                        <div className="text-[9px] font-bold text-gray-400 dark:text-gray-500 truncate">
                                                                            {r.role}
                                                                        </div>
                                                                        <div className="text-[10px] font-black text-gray-700 dark:text-gray-100 truncate">
                                                                            {r.employee}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div className="w-14 text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate">
                                                                        {r.role}
                                                                    </div>
                                                                )}
                                                                <div
                                                                    className={`relative flex-1 min-w-[140px] h-3.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden border border-gray-200/80 dark:border-gray-700 ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'ring-2 ring-rose-300 dark:ring-rose-500/60' : ''
                                                                    }`}
                                                                >
                                                                    <div
                                                                        className="h-3.5 rounded-full shadow-sm"
                                                                        style={{
                                                                            width: `${widthPct}%`,
                                                                            backgroundColor: barColor,
                                                                        }}
                                                                    ></div>
                                                                    {selectedMetric === 'avgHours' && rowMax > 0 && (
                                                                        <div
                                                                            className="absolute top-0 bottom-0 w-[2px] bg-slate-500/80 dark:bg-slate-300/80"
                                                                            style={{ left: `${stdPct}%` }}
                                                                            title={`标准 ${formatHours(effectiveStd)}`}
                                                                        ></div>
                                                                    )}
                                                                </div>
                                                                <div
                                                                    className={`w-14 text-right text-[10px] font-bold ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'text-rose-600 dark:text-rose-400' : 'text-gray-700 dark:text-gray-100'
                                                                    }`}
                                                                >
                                                                    {display}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className={CARD_STYLE}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-indigo-600 rounded-full"></span>
                            建料时效
                        </h3>
                        <div className="text-[10px] text-gray-400 mt-1">按“建料时效→基础信息/受控图纸/质检项目/包装信息”层级汇总展示（可展开）</div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                        <span className="text-[11px] font-bold text-gray-500 pl-1">处理人:</span>
                        <select
                            value={materialHandlerFocus}
                            onChange={(e) => setMaterialHandlerFocus(e.target.value)}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {materialHandlerOptions.map((h) => (
                                <option key={h} value={h}>
                                    {h}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => openStdEditor('material')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-1 rounded-lg shadow-sm"
                        >
                            标准时间设置
                        </button>
                    </div>
                </div>
                <div className="mt-3 relative overflow-x-auto border border-gray-100 dark:border-gray-700 rounded-xl">
                    <table className="min-w-max text-[11px]">
                        <thead className="bg-gray-50 dark:bg-gray-800/70">
                            <tr>
                                <th className="sticky left-0 z-20 w-32 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70">流程</th>
                                {materialDeptColumns.map((dept) => (
                                    <th key={dept} className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700">
                                        {dept}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {materialVisibleNodes.map((n) => (
                                <tr key={n.id} className={`border-t border-gray-100 dark:border-gray-800 ${n.hasChildren ? 'bg-gray-50/60 dark:bg-gray-800/40' : ''}`}>
                                    <td className="sticky left-0 z-10 px-3 py-2 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-2" style={{ paddingLeft: `${n.depth * 14}px` }}>
                                            {n.hasChildren ? (
                                                <button type="button" onClick={() => setMaterialExpanded((prev) => ({ ...prev, [n.id]: !(prev[n.id] ?? true) }))} className="w-5 h-5 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-[12px] font-black">
                                                    {materialExpanded[n.id] === false ? '+' : '−'}
                                                </button>
                                            ) : (
                                                <div className="w-5 h-5"></div>
                                            )}
                                            <div className={`${n.hasChildren ? 'font-black' : 'font-bold'} text-[11px] text-gray-700 dark:text-gray-100`}>{n.label}</div>
                                        </div>
                                    </td>
                                    {materialDeptColumns.map((dept) => {
                                        const items = materialTreeData.cellMap[n.id]?.[dept] ?? [];
                                        if (!items.length) return <td key={dept} className="min-w-[280px] px-3 py-2 text-center text-[10px] text-gray-300 dark:text-gray-600">-</td>;
                                        const rowMax = materialRowMaxByNode[n.id] ?? 0;
                                        return (
                                            <td key={dept} className="min-w-[280px] px-3 py-2 align-top">
                                                <div className="space-y-1.5">
                                                    {items.map((r) => {
                                                        const effectiveStd = getEffectiveStd('material', n.id, r.role, r.standardHours);
                                                        const value =
                                                            selectedMetric === 'standardHours' ? effectiveStd : getMetricValueFromRow(r, selectedMetric);
                                                        const widthPct = rowMax > 0 ? Math.max(18, (value / rowMax) * 95) : 0;
                                                        const stdPct = rowMax > 0 ? Math.max(0, Math.min(95, (effectiveStd / rowMax) * 95)) : 0;
                                                        const isOverStd = Number.isFinite(effectiveStd) && r.avgHours > effectiveStd;
                                                        const display = selectedMetric === 'totalHours' || selectedMetric === 'avgHours' || selectedMetric === 'standardHours' ? formatHours(value) : String(value);
                                                        const barColor = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'][hashString(`${r.dept}|${r.role}`) % 6];
                                                        return (
                                                            <div key={`${r.dept}-${r.role}`} className="flex items-center gap-1.5">
                                                                <div className="w-20 text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate">{r.role}</div>
                                                                <div
                                                                    className={`relative flex-1 min-w-[140px] h-3.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden border border-gray-200/80 dark:border-gray-700 ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'ring-2 ring-rose-300 dark:ring-rose-500/60' : ''
                                                                    }`}
                                                                >
                                                                    <div
                                                                        className="h-3.5 rounded-full shadow-sm"
                                                                        style={{
                                                                            width: `${widthPct}%`,
                                                                            backgroundColor: barColor,
                                                                        }}
                                                                    ></div>
                                                                    {selectedMetric === 'avgHours' && rowMax > 0 && (
                                                                        <div
                                                                            className="absolute top-0 bottom-0 w-[2px] bg-slate-500/80 dark:bg-slate-300/80"
                                                                            style={{ left: `${stdPct}%` }}
                                                                            title={`标准 ${formatHours(effectiveStd)}`}
                                                                        ></div>
                                                                    )}
                                                                </div>
                                                                <div
                                                                    className={`w-14 text-right text-[10px] font-bold ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'text-rose-600 dark:text-rose-400' : 'text-gray-700 dark:text-gray-100'
                                                                    }`}
                                                                >
                                                                    {display}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className={CARD_STYLE}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-indigo-600 rounded-full"></span>
                            产品交付时效
                        </h3>
                        <div className="text-[10px] text-gray-400 mt-1">按“产品交付→采购订单/质检/品质异常”层级汇总展示（可展开）</div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-200 dark:border-gray-600 shadow-inner">
                        <span className="text-[11px] font-bold text-gray-500 pl-1">处理人:</span>
                        <select
                            value={deliveryHandlerFocus}
                            onChange={(e) => setDeliveryHandlerFocus(e.target.value)}
                            className="bg-white dark:bg-gray-800 border-none rounded-lg py-1 px-3 text-xs font-black text-indigo-600 cursor-pointer shadow-sm"
                        >
                            {deliveryHandlerOptions.map((h) => (
                                <option key={h} value={h}>
                                    {h}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => openStdEditor('delivery')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-1 rounded-lg shadow-sm"
                        >
                            标准时间设置
                        </button>
                    </div>
                </div>
                <div className="mt-3 relative overflow-x-auto border border-gray-100 dark:border-gray-700 rounded-xl">
                    <table className="min-w-max text-[11px]">
                        <thead className="bg-gray-50 dark:bg-gray-800/70">
                            <tr>
                                <th className="sticky left-0 z-20 w-32 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70">流程</th>
                                {deliveryDeptColumns.map((dept) => (
                                    <th key={dept} className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700">
                                        {dept === '质量部' ? '质量' : dept}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {deliveryVisibleNodes.map((n) => (
                                <tr key={n.id} className={`border-t border-gray-100 dark:border-gray-800 ${n.hasChildren ? 'bg-gray-50/60 dark:bg-gray-800/40' : ''}`}>
                                    <td className="sticky left-0 z-10 px-3 py-2 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-2" style={{ paddingLeft: `${n.depth * 14}px` }}>
                                            {n.hasChildren ? (
                                                <button type="button" onClick={() => setDeliveryExpanded((prev) => ({ ...prev, [n.id]: !(prev[n.id] ?? true) }))} className="w-5 h-5 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-[12px] font-black">
                                                    {deliveryExpanded[n.id] === false ? '+' : '−'}
                                                </button>
                                            ) : (
                                                <div className="w-5 h-5"></div>
                                            )}
                                            <div className={`${n.hasChildren ? 'font-black' : 'font-bold'} text-[11px] text-gray-700 dark:text-gray-100`}>{n.label}</div>
                                        </div>
                                    </td>
                                    {deliveryDeptColumns.map((dept) => {
                                        const items = deliveryTreeData.cellMap[n.id]?.[dept] ?? [];
                                        if (!items.length) return <td key={dept} className="min-w-[280px] px-3 py-2 text-center text-[10px] text-gray-300 dark:text-gray-600">-</td>;
                                        const rowMax = deliveryRowMaxByNode[n.id] ?? 0;
                                        return (
                                            <td key={dept} className="min-w-[280px] px-3 py-2 align-top">
                                                <div className="space-y-1.5">
                                                    {items.map((r) => {
                                                        const effectiveStd = getEffectiveStd('delivery', n.id, r.role, r.standardHours);
                                                        const value =
                                                            selectedMetric === 'standardHours' ? effectiveStd : getMetricValueFromRow(r, selectedMetric);
                                                        const widthPct = rowMax > 0 ? Math.max(18, (value / rowMax) * 95) : 0;
                                                        const stdPct = rowMax > 0 ? Math.max(0, Math.min(95, (effectiveStd / rowMax) * 95)) : 0;
                                                        const isOverStd = Number.isFinite(effectiveStd) && r.avgHours > effectiveStd;
                                                        const display = selectedMetric === 'totalHours' || selectedMetric === 'avgHours' || selectedMetric === 'standardHours' ? formatHours(value) : String(value);
                                                        const barColor = ['#0ea5e9', '#f97316', '#22c55e', '#a855f7', '#ef4444', '#3b82f6'][hashString(`${r.dept}|${r.role}`) % 6];
                                                        return (
                                                            <div key={`${r.dept}-${r.role}`} className="flex items-center gap-1.5">
                                                                <div className="w-20 text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate">{r.role}</div>
                                                                <div
                                                                    className={`relative flex-1 min-w-[140px] h-3.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden border border-gray-200/80 dark:border-gray-700 ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'ring-2 ring-rose-300 dark:ring-rose-500/60' : ''
                                                                    }`}
                                                                >
                                                                    <div
                                                                        className="h-3.5 rounded-full shadow-sm"
                                                                        style={{
                                                                            width: `${widthPct}%`,
                                                                            backgroundColor: barColor,
                                                                        }}
                                                                    ></div>
                                                                    {selectedMetric === 'avgHours' && rowMax > 0 && (
                                                                        <div
                                                                            className="absolute top-0 bottom-0 w-[2px] bg-slate-500/80 dark:bg-slate-300/80"
                                                                            style={{ left: `${stdPct}%` }}
                                                                            title={`标准 ${formatHours(effectiveStd)}`}
                                                                        ></div>
                                                                    )}
                                                                </div>
                                                                <div
                                                                    className={`w-14 text-right text-[10px] font-bold ${
                                                                        selectedMetric === 'avgHours' && isOverStd ? 'text-rose-600 dark:text-rose-400' : 'text-gray-700 dark:text-gray-100'
                                                                    }`}
                                                                >
                                                                    {display}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className={CARD_STYLE}>
                <div className="flex items-end justify-between gap-3 flex-wrap mb-3">
                    <div>
                        <h3 className={TITLE_STYLE}>
                            <span className="w-1.5 h-5 bg-indigo-600 rounded-full"></span>
                            询报价节点时效
                        </h3>
                        <p className="text-[10px] text-gray-400 mt-1">
                            最左列为大流程（商机/销售询价/销售报价），第二列为业务节点；右侧为各部门在该节点下不同岗位的{metricLabel}柱状时效。
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="text-[10px] text-gray-400">
                            指标：{metricLabel}；部门列可受上方“部门/岗位”筛选影响（为空表示当前筛选下无数据）。
                        </div>
                        <button
                            type="button"
                            onClick={() => openStdEditor('matrix')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-1 rounded-lg shadow-sm"
                        >
                            标准时间设置
                        </button>
                    </div>
                </div>
                <div className="relative overflow-x-auto border border-gray-100 dark:border-gray-700 rounded-xl">
                    <table className="min-w-max text-[11px]">
                        <thead className="bg-gray-50 dark:bg-gray-800/70">
                            <tr>
                                <th
                                    rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                    className="sticky left-0 z-30 w-24 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70"
                                >
                                    大流程
                                </th>
                                <th
                                    rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                    className="sticky left-24 z-30 w-32 px-3 py-2 text-left font-black text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/70"
                                >
                                    业务节点
                                </th>
                                {matrixDeptGroups.salesTeam.length > 0 && (
                                    <th
                                        colSpan={matrixDeptGroups.salesTeam.length}
                                        className="px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                    >
                                        销售团队
                                    </th>
                                )}
                                {matrixDeptGroups.remaining.map((dept) => (
                                    <th
                                        key={dept}
                                        rowSpan={matrixDeptGroups.salesTeam.length > 0 ? 2 : 1}
                                        className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                    >
                                        {dept === '大客户销售部' ? '大客户部' : dept}
                                    </th>
                                ))}
                            </tr>
                            {matrixDeptGroups.salesTeam.length > 0 && (
                                <tr>
                                    {matrixDeptGroups.salesTeam.map((dept) => (
                                        <th
                                            key={dept}
                                            className="min-w-[280px] px-3 py-2 text-left font-black text-gray-700 dark:text-gray-100 border-b border-gray-100 dark:border-gray-700"
                                        >
                                            {dept === '大客户销售部' ? '大客户部' : dept}
                                        </th>
                                    ))}
                                </tr>
                            )}
                        </thead>
                        <tbody>
                            {(() => {
                                const groups: Record<string, string[]> = {};
                                stageOptions.forEach((stage) => {
                                    const parts = stage.split('-');
                                    const group = parts[0] ?? stage;
                                    if (!groups[group]) groups[group] = [];
                                    groups[group].push(stage);
                                });
                                const entries = Object.entries(groups);
                                return entries.map(([group, stages]) =>
                                    stages.map((stage, index) => {
                                        const parts = stage.split('-');
                                        const stageLabel = parts[1] ?? stage;
                                        return (
                                            <tr key={stage} className="border-t border-gray-100 dark:border-gray-800">
                                                {index === 0 && (
                                                    <td
                                                        rowSpan={stages.length}
                                                        className="sticky left-0 z-20 px-3 py-2 align-top text-[11px] font-black text-gray-800 dark:text-gray-100 bg-gray-50 dark:bg-gray-800/60 border-r border-gray-100 dark:border-gray-700"
                                                    >
                                                        {group}
                                                    </td>
                                                )}
                                                <td className="sticky left-24 z-20 px-3 py-2 align-top text-[11px] font-bold text-gray-700 dark:text-gray-100 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700">
                                                    {stageLabel}
                                                </td>
                                                {matrixDeptGroups.ordered.map((dept) => {
                                                    const key = `${stage}||${dept}`;
                                                    const items = matrixCellMap[key] ?? [];
                                                    if (!items.length) {
                                                        return (
                                                            <td
                                                                key={dept}
                                                                className="min-w-[280px] px-3 py-2 align-top text-center text-[10px] text-gray-300 dark:text-gray-600"
                                                            >
                                                                -
                                                            </td>
                                                        );
                                                    }
                                                    return (
                                                        <td key={dept} className="min-w-[280px] px-3 py-2 align-top">
                                                            <div className="space-y-1.5">
                                                                {items.map((r) => {
                                                                                    const effectiveStd = getEffectiveStd('matrix', stage, r.role, r.standardHours);
                                                                                    const value =
                                                                                        selectedMetric === 'standardHours'
                                                                                            ? effectiveStd
                                                                                            : getMetricValueFromRow(r, selectedMetric);
                                                                    const widthPct = matrixMaxMetric > 0 ? Math.max(18, (value / matrixMaxMetric) * 95) : 0;
                                                                                    const stdPct = matrixMaxMetric > 0 ? Math.max(0, Math.min(95, (effectiveStd / matrixMaxMetric) * 95)) : 0;
                                                                                    const isOverStd = Number.isFinite(effectiveStd) && r.avgHours > effectiveStd;
                                                                    const display =
                                                                        selectedMetric === 'totalHours' ||
                                                                        selectedMetric === 'avgHours' ||
                                                                        selectedMetric === 'standardHours'
                                                                            ? formatHours(value)
                                                                            : String(value);
                                                                    const colorKey = `${r.dept}-${r.role}`;
                                                                    const barColor = seriesColors[colorKey] ?? '#6366f1';
                                                                    return (
                                                                        <div key={`${r.dept}-${r.role}`} className="flex items-center gap-1.5">
                                                                            {showEmployees ? (
                                                                                <div className="w-24 leading-tight">
                                                                                    <div className="text-[9px] font-bold text-gray-400 dark:text-gray-500 truncate">
                                                                                        {r.role}
                                                                                    </div>
                                                                                    <div className="text-[10px] font-black text-gray-700 dark:text-gray-100 truncate">
                                                                                        {r.employee}
                                                                                    </div>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="w-14 text-[10px] font-bold text-gray-600 dark:text-gray-300 truncate">
                                                                                    {r.role}
                                                                                </div>
                                                                            )}
                                                                                            <div
                                                                                                className={`relative flex-1 min-w-[140px] h-3.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden border border-gray-200/80 dark:border-gray-700 ${
                                                                                                    selectedMetric === 'avgHours' && isOverStd
                                                                                                        ? 'ring-2 ring-rose-300 dark:ring-rose-500/60'
                                                                                                        : ''
                                                                                                }`}
                                                                                            >
                                                                                <div
                                                                                    className="h-3.5 rounded-full shadow-sm"
                                                                                    style={{
                                                                                        width: `${widthPct}%`,
                                                                                        backgroundColor: barColor,
                                                                                    }}
                                                                                ></div>
                                                                                {selectedMetric === 'avgHours' && matrixMaxMetric > 0 && (
                                                                                    <div
                                                                                        className="absolute top-0 bottom-0 w-[2px] bg-slate-500/80 dark:bg-slate-300/80"
                                                                                        style={{ left: `${stdPct}%` }}
                                                                                                        title={`标准 ${formatHours(effectiveStd)}`}
                                                                                    ></div>
                                                                                )}
                                                                            </div>
                                                                                            <div
                                                                                                className={`w-14 text-right text-[10px] font-bold ${
                                                                                                    selectedMetric === 'avgHours' && isOverStd
                                                                                                        ? 'text-rose-600 dark:text-rose-400'
                                                                                                        : 'text-gray-700 dark:text-gray-100'
                                                                                                }`}
                                                                                            >
                                                                                                {display}
                                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })
                                );
                            })()}
                        </tbody>
                    </table>
                </div>
            </div>

            {stdEditor.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
                    <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                            <div className="text-sm font-black text-gray-900 dark:text-gray-100">
                                标准时间设置 · {stdPanelLabel[stdEditor.panel]}
                            </div>
                            <button
                                type="button"
                                onClick={() => setStdEditor((p) => ({ ...p, open: false }))}
                                className="w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-200 font-black"
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div>
                                    <div className="text-[11px] font-bold text-gray-500 mb-1">节点</div>
                                    <select
                                        value={stdEditor.nodeKey}
                                        onChange={(e) => {
                                            const nodeKey = e.target.value;
                                            const role = stdEditor.role;
                                            const existing = nodeKey && role ? standardOverrides[stdEditor.panel]?.[nodeKey]?.[role] : undefined;
                                            setStdEditor((p) => ({
                                                ...p,
                                                nodeKey,
                                                hours: typeof existing === 'number' && Number.isFinite(existing) ? String(existing) : p.hours,
                                            }));
                                        }}
                                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-2 text-xs font-black text-gray-800 dark:text-gray-100"
                                    >
                                        {stdNodeOptionsByPanel[stdEditor.panel].map((n) => (
                                            <option key={n.key} value={n.key}>
                                                {n.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold text-gray-500 mb-1">角色</div>
                                    <select
                                        value={stdEditor.role}
                                        onChange={(e) => {
                                            const role = e.target.value;
                                            const nodeKey = stdEditor.nodeKey;
                                            const existing = nodeKey && role ? standardOverrides[stdEditor.panel]?.[nodeKey]?.[role] : undefined;
                                            setStdEditor((p) => ({
                                                ...p,
                                                role,
                                                hours: typeof existing === 'number' && Number.isFinite(existing) ? String(existing) : p.hours,
                                            }));
                                        }}
                                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-2 text-xs font-black text-gray-800 dark:text-gray-100"
                                    >
                                        {stdRoleOptionsByPanel[stdEditor.panel].map((r) => (
                                            <option key={r} value={r}>
                                                {r}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold text-gray-500 mb-1">标准时长（小时）</div>
                                    <input
                                        value={stdEditor.hours}
                                        onChange={(e) => setStdEditor((p) => ({ ...p, hours: e.target.value }))}
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder={stdEditorCurrentBaseStd !== undefined ? String(stdEditorCurrentBaseStd) : ''}
                                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg py-2 px-2 text-xs font-black text-gray-800 dark:text-gray-100"
                                    />
                                </div>
                            </div>

                            <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                当前：{(() => {
                                    const existing =
                                        stdEditor.nodeKey && stdEditor.role
                                            ? standardOverrides[stdEditor.panel]?.[stdEditor.nodeKey]?.[stdEditor.role]
                                            : undefined;
                                    if (typeof existing === 'number' && Number.isFinite(existing)) return `已设置 ${formatHours(existing)}`;
                                    if (stdEditorCurrentBaseStd !== undefined) return `默认 ${formatHours(stdEditorCurrentBaseStd)}`;
                                    return '无';
                                })()}
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const hours = Number(stdEditor.hours);
                                        if (!stdEditor.nodeKey || !stdEditor.role) return;
                                        setStdOverride(stdEditor.panel, stdEditor.nodeKey, stdEditor.role, hours);
                                    }}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black px-3 py-2 rounded-lg shadow-sm"
                                >
                                    保存
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!stdEditor.nodeKey || !stdEditor.role) return;
                                        clearStdOverride(stdEditor.panel, stdEditor.nodeKey, stdEditor.role);
                                        setStdEditor((p) => ({ ...p, hours: '' }));
                                    }}
                                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-xs font-black px-3 py-2 rounded-lg shadow-sm"
                                >
                                    清除
                                </button>
                            </div>

                            <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
                                <div className="text-[11px] font-black text-gray-800 dark:text-gray-100 mb-2">已配置</div>
                                <div className="max-h-56 overflow-auto space-y-2">
                                    {Object.entries(standardOverrides[stdEditor.panel] ?? {}).length === 0 ? (
                                        <div className="text-[11px] text-gray-400">暂无</div>
                                    ) : (
                                        Object.entries(standardOverrides[stdEditor.panel] ?? {})
                                            .flatMap(([nodeKey, byRole]) =>
                                                Object.entries(byRole).map(([role, hours]) => ({ nodeKey, role, hours }))
                                            )
                                            .sort((a, b) => {
                                                const an = stdNodeLabelByPanel[stdEditor.panel]?.[a.nodeKey] ?? a.nodeKey;
                                                const bn = stdNodeLabelByPanel[stdEditor.panel]?.[b.nodeKey] ?? b.nodeKey;
                                                const c1 = an.localeCompare(bn, 'zh');
                                                if (c1 !== 0) return c1;
                                                return a.role.localeCompare(b.role, 'zh');
                                            })
                                            .map((x) => (
                                                <div
                                                    key={`${x.nodeKey}||${x.role}`}
                                                    className="flex items-center justify-between gap-3 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="text-[11px] font-black text-gray-800 dark:text-gray-100 truncate">
                                                            {stdNodeLabelByPanel[stdEditor.panel]?.[x.nodeKey] ?? x.nodeKey}
                                                        </div>
                                                        <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                            {x.role} · {formatHours(Number(x.hours))}
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => clearStdOverride(stdEditor.panel, x.nodeKey, x.role)}
                                                        className="shrink-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-[11px] font-black px-2 py-1 rounded-lg"
                                                    >
                                                        删除
                                                    </button>
                                                </div>
                                            ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OperationsTimelinessDashboard;
