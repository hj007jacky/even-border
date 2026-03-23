export interface Metric {
    name: string;
    target?: string | number;
    formula?: string;
    description?: string;
    source?: string;
    level?: string;
    category?: string;
    period?: string;
    statPeriod?: string;
}

export const performanceData: { [key: string]: Metric[] } = {
  "财务": [
    {
      "name": "销售计划完成率-总",
      "target": 1,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售实际达成总额/销售计划总额*100%",
      "description": "以系统出货统计金额为准\r\n（销售保底目标15500万，激励目标17000万/年，不含国际贸易）",
      "source": "财务部"
    },
    {
      "name": "销售计划完成率-大客户",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售实际达成总额/销售计划总额*100%",
      "description": "以系统出货统计金额为准\r\n（销售目标9429万/年）",
      "source": "财务部"
    },
    {
      "name": "销售计划完成率-业务开发",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售实际达成总额/销售计划总额*100%",
      "description": "以系统出货统计金额为准\r\n（销售保底目标3128万，激励目标3864万/年）",
      "source": "财务部"
    },
    {
      "name": "销售计划完成率-数字营销",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售实际达成总额/销售计划总额*100%",
      "description": "以系统出货统计金额为准\r\n（销售保底目标3000万，激励目标4109万/年，不含国际贸易）",
      "source": "财务部"
    },
    {
      "name": "销售计划完成率-五金件",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售实际达成总额/销售计划总额*100%",
      "description": "以系统出货统计金额为准\r\n（销售目标5000万/年）\r\n按产品种类及一级目录名称区分",
      "source": "财务部"
    },
    {
      "name": "销售毛利率目标达成率-总",
      "target": 1,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "实际毛利水平/目标毛利水平*100%",
      "description": "毛利水平：目标值40.5%（返利前）",
      "source": "财务部"
    },
    {
      "name": "销售毛利率目标达成率-大客户",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "实际毛利水平/目标毛利水平*100%",
      "description": "毛利水平：目标值41.5%",
      "source": "财务部"
    },
    {
      "name": "销售毛利率目标达成率-业务开发",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "实际毛利水平/目标毛利水平*100%",
      "description": "毛利水平：目标值40%\r\n（上半年36%、下半年42%）",
      "source": "财务部"
    },
    {
      "name": "销售毛利率目标达成率-数字营销",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "实际毛利水平/目标毛利水平*100%",
      "description": "毛利水平：目标值40%",
      "source": "财务部"
    },
    {
      "name": "库存周转天数-活跃库",
      "target": "≤70天",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "计算期天数/（总销售成本/活跃库平均库存）",
      "description": "从取得存货开始 ，至消耗、销售为止所经历的天数-活跃库，剔除ARGO/FLEXA业务",
      "source": "财务部"
    },
    {
      "name": "收款周转天数-总",
      "target": "≤69天",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "∑（实收金额*实收加权天数）/∑实收金额",
      "description": "从客户收回资金所需的时间，含所有收款",
      "source": "财务部"
    },
    {
      "name": "收款周转天数-大客户",
      "target": "≤82天",
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "∑（实收金额*实收加权天数）/∑实收金额",
      "description": "从客户收回资金所需的时间，含所有收款",
      "source": "财务部"
    },
    {
      "name": "应/预付账款周转天数",
      "target": "≥66天",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "∑（实付金额*实付加权天数）/∑实付金额",
      "description": "向供应商支付资金所需的时间",
      "source": "财务部"
    },
    {
      "name": "EV产品销售占比-总",
      "target": 0.6,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "EV产品销售额/全部产品销售额",
      "description": "EV产品与全部销售额的占比",
      "source": "财务部"
    },
    {
      "name": "EV产品销售占比-大客户",
      "target": 0.57,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "EV产品销售额/全部产品销售额",
      "description": "EV产品与全部销售额的占比",
      "source": "财务部"
    },
    {
      "name": "EV产品销售占比-业务开发",
      "target": 0.57,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "EV产品销售额/全部产品销售额",
      "description": "EV产品与全部销售额的占比\r\n（上半年42%、下半年65%）",
      "source": "财务部"
    },
    {
      "name": "EV产品销售占比-数字营销",
      "target": 0.7,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "EV产品销售额/全部产品销售额",
      "description": "EV产品与全部销售额的占比",
      "source": "财务部"
    },
    {
      "name": "物流成本率-国内成本（按销售额）",
      "target": 0.0045,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "销售出库相关运费/（相关销售额+寄售出库销售额）*100%",
      "description": "销售出库相关运费：含快递公司和自送费用",
      "source": "财务部"
    },
    {
      "name": "到期应收款回款率",
      "target": 0.82,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "总回款金额/(到期应收账款余额+总回款金额）",
      "description": "客户账期内回款的情况",
      "source": "财务部"
    }
  ],
  "客户与市场": [
    {
      "name": "拉新数量",
      "target": "8000个/年",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "通过市场推广获取的新客户数量-国内所有平台",
      "description": "通过市场推广获取的新客户数量（来源为商城、400电话、官网、Info 邮箱的新客户）\r\n（动态指标，各季度目标值动态调整）",
      "source": "数字营销部"
    },
    {
      "name": "拉新成本",
      "target": "168元/个",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "获得每个新报价客户的成本-国内所有平台",
      "description": "所有推广费/新报价客户数量",
      "source": "数字营销部"
    }
  ],
  "运营": [
    {
      "name": "产品开发与推广",
      "target": "动态",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "按实际完成情况",
      "description": "包括品类开发、供方开发、产品培训及产品技术交流会，滚动制定每季计划",
      "source": "产品部"
    },
    {
      "name": "专利技术数量",
      "target": "8个/年",
      "level": "公司级",
      "category": "考核",
      "period": "年度",
      "statPeriod": "年度",
      "formula": "按实际完成的数量",
      "description": "自主申请受理并未被驳回的产品实用新型专利技术数量；发明专利可作为加分项",
      "source": "财务部"
    },
    {
      "name": "产品应用案例数量",
      "target": "≥12",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "按实际完成数量",
      "description": "产品应用案例完成的数量指标，提交并审核通过\r\n要求：各部门每季均不少于12个",
      "source": "研发部"
    },
    {
      "name": "供方交付合格率",
      "target": 0.68,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "批量合格批次数/批量进货批次数*100%",
      "description": "特采算不合格,分子分母都去除样品",
      "source": "质量部"
    },
    {
      "name": "产品交付准时率",
      "target": 0.995,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "准时交付批次数/总批次*100%",
      "description": "订单到了最后更新的交货日期未发货视为延迟。",
      "source": "订单管理部"
    },
    {
      "name": "产品入库及时率",
      "target": 0.9,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "准时入库批次/入库总批次×100% ",
      "description": "单据更新时间-单据推单时间＞1个工作日，则视为延时批次",
      "source": "仓储部"
    },
    {
      "name": "产品发货及时率",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "准时出货批次/出货总批次×100%",
      "description": "出货日期-要货日期>1个工作日，则视为延时批次；16点半以后的第二天发货，视为准时",
      "source": "仓储部"
    },
    {
      "name": "检验准时率",
      "target": 0.99,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "准时检验批数/总批数*100%",
      "description": "质检创建时间－采购报检时间： 时效小于1天",
      "source": "质量部"
    },
    {
      "name": "供应商寻源反馈时效",
      "target": "≥90%",
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "考核当期按时完成的供应商寻源数量/供应商寻源总数*100%",
      "description": "国产产品所有物料，不包括项目及品牌产品\r\n时效：2个工作日",
      "source": "采购部"
    },
    {
      "name": "样品开发周期-非标件",
      "target": 16,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "下单日期-入库日期",
      "description": "样品实际交付周期，按入库时间算",
      "source": "采购部"
    },
    {
      "name": "EV料采购成本降低率",
      "target": 0.05,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "Σ报告期数量*（报告期单价-基期单价）/Σ（报告期数量*基期单价）*100%",
      "description": "同比因素分析，因价格变化而引起的成本降低比率",
      "source": "财务部"
    }
  ],
  "资源": [
    {
      "name": "招聘计划完成率",
      "target": 0.85,
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "实际报到人数/应报到人数*100%",
      "description": "招聘周期内实际报到人数占比",
      "source": "人事行政部"
    },
    {
      "name": "员工流失率",
      "target": "≤3%",
      "level": "公司级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "月度",
      "formula": "员工离职数/员工总人数*100%",
      "description": "员工离职人数占比",
      "source": "人事行政部"
    },
    {
      "name": "信息系统核心业务运行保障",
      "target": "0次",
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "处理恢复时间<1天",
      "description": "系统故障频次，处理恢复时间\r\n各业务系统\r\n因供应商主导导致的问题酌情处理",
      "source": "大数据中心"
    },
    {
      "name": "IT信息化制度建设",
      "target": 1,
      "level": "部门级",
      "category": "考核",
      "period": "季度",
      "statPeriod": "季度",
      "formula": "按实际完成情况",
      "description": "拟定计划后推进实施",
      "source": "大数据中心"
    }
  ]
};


// Helper types and functions to support existing components

export interface DashboardChartRow {
    month: string;
    target: number | null;
    actual: number | null;
    baseline: number | null;
    quarter?: string;
    isQuarter?: boolean;
    completionRate?: number | null;
    __metric?: Metric;
    __targetRaw?: number;
    __actualRaw?: number;
}

export const shouldShowMetric = (metric: Metric): boolean => {
    return true;
};

export const isQuarterlyMetric = (metric: Metric): boolean => {
    return metric.period === '季度' || metric.statPeriod === '季度';
};

export const isSummableMetric = (metric: Metric): boolean => {
    const nonSummableKeywords = ['率', '占比', '天数', '周期', '时效', '平均', '单价', '成本'];
    if (!metric.name) return false;
    
    // Check for '率', '占比' first
    if (metric.name.includes('率') || metric.name.includes('占比')) return false;
    
    // Check for specific keywords
    if (nonSummableKeywords.some(k => metric.name.includes(k))) return false;
    
    return true;
};

export const parseTargetToNumber = (target: string | number | undefined): number | null => {
    if (target === undefined || target === null || target === '') return null;
    if (typeof target === 'number') return target;
    
    const raw = String(target);
    const match = raw.match(/(\d+(\.\d+)?)/);
    if (!match) return null;
    const n = parseFloat(match[0]);
    if (!Number.isFinite(n)) return null;
    if (raw.includes('%')) return n / 100;
    return n;
};

export type TimeGranularity = 'month' | 'quarter' | 'year';

export interface MetricSeriesOptions {
    granularity?: TimeGranularity;
    year?: number;
    department?: string;
    employee?: string;
    statMonth?: number;
}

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

const inferIsRatioMetric = (metric: Metric): boolean => {
    if (typeof metric.target === 'number' && metric.target > 0 && metric.target <= 1) return true;
    if (typeof metric.target === 'string' && metric.target.includes('%')) return true;
    if (metric.formula && metric.formula.includes('100%')) return true;
    if (metric.name.includes('率')) return true;
    if (metric.name.includes('占比')) return true;
    if (metric.name.includes('完成')) return true;
    return false;
};

const inferBaseTarget = (metric: Metric): number => {
    const parsed = parseTargetToNumber(metric.target);
    if (parsed != null) return parsed;
    if (inferIsRatioMetric(metric)) return 0.9;
    if (metric.name.includes('天数')) return 60;
    if (metric.name.includes('周期') || metric.name.includes('时效')) return 16;
    if (metric.name.includes('数量') || (typeof metric.target === 'string' && metric.target.includes('个'))) return 100;
    return 1000;
};

const periodLabels = (granularity: TimeGranularity, year: number): string[] => {
    if (granularity === 'quarter') return ['Q1', 'Q2', 'Q3', 'Q4'];
    if (granularity === 'year') return Array.from({ length: 10 }, (_, i) => String(year - 9 + i));
    return Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
};

export const generateDimensionMetricSeries = (dimension: string, metricName: string, options?: MetricSeriesOptions): DashboardChartRow[] => {
    const granularity: TimeGranularity = options?.granularity ?? 'month';
    const year = options?.year ?? new Date().getFullYear();
    const department = options?.department ?? '全部';
    const employee = options?.employee ?? '全部';
    const statMonth = options?.statMonth ?? new Date().getMonth() + 1;

    const metric = (performanceData[dimension] ?? []).find((m) => m.name === metricName);
    const baseTarget = metric ? inferBaseTarget(metric) : 100;
    const isRatio = metric ? inferIsRatioMetric(metric) : false;

    const seed = hashString([dimension, metricName, granularity, String(year), department, employee, String(statMonth)].join('|'));
    const rand = mulberry32(seed);

    const labels = periodLabels(granularity, year);
    const deptFactor = 0.92 + (hashString(department) % 17) / 100;
    const empFactor = 0.95 + (hashString(employee) % 13) / 100;
    const scopeFactor = deptFactor * empFactor;

    return labels.map((label, idx) => {
        const t = labels.length <= 1 ? 0 : idx / (labels.length - 1);
        const trend = (rand() - 0.5) * (granularity === 'year' ? 0.18 : 0.08);
        const noise = (rand() - 0.5) * (granularity === 'year' ? 0.12 : 0.06);
        const targetRaw = baseTarget * (1 + trend) * scopeFactor;
        const actualBias = (rand() - 0.45) * (granularity === 'year' ? 0.25 : 0.18);
        const monthNo = granularity === 'month' ? idx + 1 : null;
        const quarterNo = granularity === 'quarter' ? idx + 1 : null;
        const snapshotEffect = (() => {
            if (granularity === 'month' && monthNo != null) {
                const diff = statMonth - monthNo;
                const revision = diff * 0.012 * (rand() - 0.5);
                const forecastPenalty = diff < 0 ? (Math.abs(diff) / 12) * (0.10 + rand() * 0.06) : 0;
                return revision - forecastPenalty;
            }
            if (granularity === 'quarter' && quarterNo != null) {
                const quarterEndMonth = quarterNo * 3;
                const diff = statMonth - quarterEndMonth;
                const revision = diff * 0.010 * (rand() - 0.5);
                const partialPenalty = diff < 0 ? (Math.abs(diff) / 12) * (0.18 + rand() * 0.08) : 0;
                return revision - partialPenalty;
            }
            return 0;
        })();

        const actualRaw = targetRaw * (1 + actualBias + (t - 0.5) * 0.08 + noise + snapshotEffect);
        const baselineRaw = baseTarget * (0.9 + (rand() - 0.5) * 0.1) * scopeFactor;

        const clamp = (v: number) => {
            if (!Number.isFinite(v)) return null;
            if (isRatio) return Math.min(1.5, Math.max(0, v));
            return Math.max(0, v);
        };

        return {
            month: label,
            target: clamp(targetRaw),
            actual: clamp(actualRaw),
            baseline: clamp(baselineRaw),
        };
    });
};

export const addQuarterlyInterleavedData = (data: DashboardChartRow[], metric?: Metric, scale: number = 1, lowerBetter: boolean = false): any[] => {
    const result: any[] = [];
    data.forEach((row, index) => {
        result.push(row);
        if ((index + 1) % 3 === 0) {
            const qIndex = (index + 1) / 3;
            
            let qTarget = 0;
            let qActual = 0;
            
            const r1 = data[index];
            const r2 = data[index-1];
            const r3 = data[index-2];
            
            const summable = metric ? isSummableMetric(metric) : true;
            
            if (summable) {
                qTarget = (r1?.target || 0) + (r2?.target || 0) + (r3?.target || 0);
                qActual = (r1?.actual || 0) + (r2?.actual || 0) + (r3?.actual || 0);
            } else {
                // Average for rates/ratios
                qTarget = ((r1?.target || 0) + (r2?.target || 0) + (r3?.target || 0)) / 3;
                qActual = ((r1?.actual || 0) + (r2?.actual || 0) + (r3?.actual || 0)) / 3;
            }

            // Recalculate completion rate for quarter
            let completionRate: number | null = null;
            const targetRaw = qTarget / scale;
            const actualRaw = qActual / scale;
            
             if (targetRaw === 0) {
                if (actualRaw === 0) completionRate = 100;
                else completionRate = 0;
            } else if (Number.isFinite(targetRaw) && Number.isFinite(actualRaw)) {
                if (lowerBetter) {
                    if (actualRaw !== 0) completionRate = (targetRaw / actualRaw) * 100;
                } else {
                    completionRate = (actualRaw / targetRaw) * 100;
                }
            }

             result.push({
                month: `Q${qIndex}`,
                target: qTarget,
                actual: qActual,
                baseline: 0,
                isQuarter: true,
                completionRate: completionRate
            });
        }
    });
    return result;
};

export const isQuarterlyOnlyMetric = (metric: Metric): boolean => {
    return metric.statPeriod === '季度' || metric.statPeriod === '年度';
};

export const addQuarterlySummaryOnlyData = (data: DashboardChartRow[], metric?: Metric, scale: number = 1, lowerBetter: boolean = false): any[] => {
    const result: any[] = [];
    data.forEach((row, index) => {
        if ((index + 1) % 3 === 0) {
            const qIndex = (index + 1) / 3;
            
            let qTarget = 0;
            let qActual = 0;
            
            const r1 = data[index];
            const r2 = data[index-1];
            const r3 = data[index-2];
            
            const summable = metric ? isSummableMetric(metric) : true;
            
            if (summable) {
                qTarget = (r1?.target || 0) + (r2?.target || 0) + (r3?.target || 0);
                qActual = (r1?.actual || 0) + (r2?.actual || 0) + (r3?.actual || 0);
            } else {
                 // Average for rates/ratios
                qTarget = ((r1?.target || 0) + (r2?.target || 0) + (r3?.target || 0)) / 3;
                qActual = ((r1?.actual || 0) + (r2?.actual || 0) + (r3?.actual || 0)) / 3;
            }

            // Recalculate completion rate
             let completionRate: number | null = null;
            const targetRaw = qTarget / scale;
            const actualRaw = qActual / scale;
            
             if (targetRaw === 0) {
                if (actualRaw === 0) completionRate = 100;
                else completionRate = 0;
            } else if (Number.isFinite(targetRaw) && Number.isFinite(actualRaw)) {
                if (lowerBetter) {
                    if (actualRaw !== 0) completionRate = (targetRaw / actualRaw) * 100;
                } else {
                    completionRate = (actualRaw / targetRaw) * 100;
                }
            }

             result.push({
                month: `Q${qIndex}`,
                target: qTarget,
                actual: qActual,
                baseline: 0,
                isQuarter: true,
                completionRate: completionRate
            });
        }
    });
    return result;
};
