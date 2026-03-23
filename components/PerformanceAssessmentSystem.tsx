import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { performanceData } from '../performanceData';

// --- 类型定义 ---

// 周期类型
type PeriodType = 'yearly' | 'quarterly' | 'monthly';

// 考核层级
type AssessmentLevel = 'company' | 'department' | 'employee';

// 部门列表
const DEPARTMENTS = ['大客户部', '业务开发部', '数字营销部', '财务部', '运营部', '资源部', '质量部', '研发部', '产品部', '订单管理部', '仓储部', '采购部', '技术部', '实验室', '人事行政部', '大数据中心'];

// 员工列表 (模拟)
const EMPLOYEES: Record<string, string[]> = {
  '大客户部': ['张三', '李四'],
  '业务开发部': ['王五', '赵六'],
  '数字营销部': ['孙七'],
  '财务部': ['钱八'],
  '运营部': ['周九'],
  '资源部': ['吴十'],
  // ... 其他部门可按需补充
};

// 1. 指标库项 (Metric Item) - 归一化后的指标
interface MetricLibraryItem {
  name: string;
  defaultUnit: string; // 'currency' | 'percentage' | 'number' | 'text'
  description?: string;
}

// 2. 考核计划 (Assessment Plan) - 对应一次具体的考核设定
interface AssessmentPlan {
  id: string;
  year: number;
  metricName: string; // 关联 MetricLibraryItem
  
  level: AssessmentLevel; // 考核层级
  assessmentPeriod: PeriodType; // 考核周期 (决定填报粒度)
  statisticPeriod: PeriodType; // 统计周期 (目前简化为与考核周期一致，或仅作为展示)
  
  targetObjects: string[]; // 目标对象列表 (部门名或员工名)
  objectStatus?: Record<string, 'active' | 'resigned'>; // 对象状态 (在职/离职)
  parentPlanId?: string; // 父指标计划ID
  
  // 填报数据:Map<对象名, Map<周期Key, {target, actual, manual, isOverridden}>>
  // 为了序列化方便，使用对象结构
  entries: Record<string, Record<string, EntryData>>; 
}

interface EntryData {
  target: string | number | null;
  actualSystem: string | number | null;
  actualManual: string | number | null;
  isOverridden: boolean;
  note?: string;
}

// --- 辅助函数 ---

// 从 performanceData 提取并归一化指标
const extractMetrics = (): MetricLibraryItem[] => {
  const allMetrics = Object.values(performanceData).flat();
  const uniqueMap = new Map<string, MetricLibraryItem>();

  allMetrics.forEach(m => {
    // 归一化逻辑：不再去除后缀，保留完整名称以区分不同含义（如 -销售额 vs -占比）
    let cleanName = m.name;
    
    // 简单推断单位
    let unit = 'number';
    
    // 特殊处理用户指定的“非比例”情况
    if (m.name.includes('-销售额') || m.name.includes('-国内成本') || m.name.includes('-EV料采购成本降低值')) {
        unit = 'currency';
    } else if (m.name.includes('率') || m.name.includes('占比') || (typeof m.target === 'string' && m.target.includes('%'))) {
      unit = 'percentage';
    } else if (m.name.includes('额') || m.name.includes('成本') || m.name.includes('收入') || m.name.includes('利润')) {
      unit = 'currency';
    } else if (typeof m.target === 'string') {
        unit = 'text'; // 如 "≤70天", "8000个/年" 这种混合文本
    }

    if (!uniqueMap.has(cleanName)) {
      uniqueMap.set(cleanName, {
        name: cleanName,
        defaultUnit: unit,
        description: m.description
      });
    }
  });

  return Array.from(uniqueMap.values());
};

const generatePeriodKeys = (year: number, period: PeriodType): string[] => {
  if (period === 'monthly') {
    return Array.from({length: 12}, (_, i) => `${year}-${String(i+1).padStart(2, '0')}`);
  } else if (period === 'quarterly') {
    return [`${year}-Q1`, `${year}-Q2`, `${year}-Q3`, `${year}-Q4`];
  } else {
    return [`${year}`];
  }
};

const formatPeriodLabel = (key: string, period: PeriodType): string => {
    if (period === 'yearly') return '全年';
    if (period === 'quarterly') return key.split('-')[1]; // Q1
    if (period === 'monthly') return `${parseInt(key.split('-')[1])}月`;
    return key;
};

// 检查周期是否已过期（当前时间：2026-01-25）
const isPeriodOverdue = (year: number, period: PeriodType, key: string): boolean => {
    const now = new Date('2026-01-25');
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    if (year < currentYear) return true;
    if (year > currentYear) return false;

    // Same year
    if (period === 'yearly') return false; // Current year yearly plan is not overdue until next year
    
    if (period === 'monthly') {
        // key format: "2026-01"
        const month = parseInt(key.split('-')[1]);
        return month < currentMonth;
    }

    if (period === 'quarterly') {
        // key format: "2026-Q1"
        const q = parseInt(key.split('-')[1].replace('Q', ''));
        const currentQ = Math.ceil(currentMonth / 3);
        return q < currentQ;
    }

    return false;
};

// 检查计划是否有过期待补录的数据
const hasMissingData = (plan: AssessmentPlan): boolean => {
    const keys = generatePeriodKeys(plan.year, plan.assessmentPeriod);
    
    for (const key of keys) {
        if (!isPeriodOverdue(plan.year, plan.assessmentPeriod, key)) continue;

        // Check all target objects for missing data
        for (const obj of plan.targetObjects) {
            // Skip if resigned
            if (plan.objectStatus?.[obj] === 'resigned') continue;

            const entry = plan.entries[obj]?.[key];
            const actual = entry?.isOverridden ? entry.actualManual : entry?.actualSystem;
            
            // If actual is null/undefined/empty string, it's missing
            if (actual === null || actual === undefined || actual === '') {
                return true;
            }
        }
    }
    return false;
};

// --- 组件 ---

const PerformanceAssessmentSystem: React.FC = () => {
  // --- State ---
  const [plans, setPlans] = useState<AssessmentPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [metricLib] = useState<MetricLibraryItem[]>(extractMetrics());
  
  // 创建/编辑 Plan 的 State
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [draftPlan, setDraftPlan] = useState<Partial<AssessmentPlan>>({
    year: new Date().getFullYear(),
    level: 'department',
    assessmentPeriod: 'quarterly',
    statisticPeriod: 'monthly',
    targetObjects: [],
    entries: {},
    parentPlanId: ''
  });

  // 筛选 State
  const [filterType, setFilterType] = useState<AssessmentLevel | 'all'>('all');
  const [filterYear, setFilterYear] = useState<number | 'all'>('all');
  const [filterMetric, setFilterMetric] = useState<string>('all');
  const [filterKeyword, setFilterKeyword] = useState('');

  // --- 初始化与持久化 ---
  useEffect(() => {
    const saved = localStorage.getItem('assessment_plans_v2');
    if (saved) {
      setPlans(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (plans.length > 0) {
        localStorage.setItem('assessment_plans_v2', JSON.stringify(plans));
    }
  }, [plans]);

  // --- Handlers ---

  const handleCreatePlan = () => {
    if (!draftPlan.metricName || draftPlan.targetObjects?.length === 0) {
        alert('请选择指标并至少选择一个考核对象');
        return;
    }

    const newPlan: AssessmentPlan = {
        id: Math.random().toString(36).substr(2, 9),
        year: draftPlan.year!,
        metricName: draftPlan.metricName!,
        level: draftPlan.level as AssessmentLevel,
        assessmentPeriod: draftPlan.assessmentPeriod as PeriodType,
        statisticPeriod: draftPlan.statisticPeriod as PeriodType,
        targetObjects: draftPlan.targetObjects!,
        objectStatus: {}, // Initialize object status
        parentPlanId: draftPlan.parentPlanId || undefined,
        entries: {}
    };

    setPlans(prev => [...prev, newPlan]);
    setIsCreatorOpen(false);
    setActivePlanId(newPlan.id);
  };

  const handleUpdateEntry = (planId: string, objName: string, periodKey: string, field: 'target' | 'actual', value: string) => {
      setPlans(prev => prev.map(p => {
          if (p.id !== planId) return p;
          
          const objEntries = p.entries[objName] || {};
          const entry = objEntries[periodKey] || { 
              target: null, 
              actualSystem: null, 
              actualManual: null, 
              isOverridden: false 
          };

          let updatedEntry = { ...entry };
          if (field === 'target') {
              updatedEntry.target = value;
          } else {
              updatedEntry.actualManual = value;
              updatedEntry.isOverridden = true;
          }

          return {
              ...p,
              entries: {
                  ...p.entries,
                  [objName]: {
                      ...objEntries,
                      [periodKey]: updatedEntry
                  }
              }
          };
      }));
  };

  const handleResetOverride = (planId: string, objName: string, periodKey: string) => {
      setPlans(prev => prev.map(p => {
          if (p.id !== planId) return p;
          const objEntries = p.entries[objName] || {};
          if (!objEntries[periodKey]) return p;

          return {
              ...p,
              entries: {
                  ...p.entries,
                  [objName]: {
                      ...objEntries,
                      [periodKey]: {
                          ...objEntries[periodKey],
                          actualManual: null,
                          isOverridden: false
                      }
                  }
              }
          };
      }));
  };
  
  const handleToggleObjectStatus = (planId: string, objName: string) => {
      setPlans(prev => prev.map(p => {
          if (p.id !== planId) return p;
          const currentStatus = p.objectStatus?.[objName] || 'active';
          const newStatus = currentStatus === 'active' ? 'resigned' : 'active';
          return {
              ...p,
              objectStatus: {
                  ...p.objectStatus,
                  [objName]: newStatus
              }
          };
      }));
  };
  
  const handleDeletePlan = (id: string) => {
      if(confirm('确定删除该考核计划吗？')) {
          setPlans(prev => prev.filter(p => p.id !== id));
          if (activePlanId === id) setActivePlanId(null);
      }
  };

  // --- Import / Export ---

  const handleExport = () => {
    const data = plans.map(p => ({
        'ID (系统生成/System ID)': p.id,
        '年份 (Year)': p.year,
        '指标名称 (Metric Name)': p.metricName,
        '考核层级 (Level)': p.level,
        '考核周期 (Assessment Period)': p.assessmentPeriod,
        '统计周期 (Statistic Period)': p.statisticPeriod,
        '考核对象 (Target Objects)': p.targetObjects.join(','),
        '父指标ID (Parent Plan ID)': p.parentPlanId || ''
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "AssessmentPlans");
    XLSX.writeFile(wb, `考核计划_Export_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
          const arrayBuffer = evt.target?.result;
          const wb = XLSX.read(arrayBuffer, { type: 'array' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          
          const newPlans: AssessmentPlan[] = [];
          
          data.forEach((row: any) => {
              // Map columns back
              const id = row['ID (系统生成/System ID)'] ? String(row['ID (系统生成/System ID)']) : Math.random().toString(36).substr(2, 9);
              const year = Number(row['年份 (Year)']);
              const metricName = row['指标名称 (Metric Name)'];
              
              if(year && metricName) {
                  newPlans.push({
                      id,
                      year,
                      metricName,
                      level: row['考核层级 (Level)'] as AssessmentLevel,
                      assessmentPeriod: row['考核周期 (Assessment Period)'] as PeriodType,
                      statisticPeriod: row['统计周期 (Statistic Period)'] as PeriodType,
                      targetObjects: row['考核对象 (Target Objects)'] ? String(row['考核对象 (Target Objects)']).split(',').map((s: string) => s.trim()) : [],
                      parentPlanId: row['父指标ID (Parent Plan ID)'] ? String(row['父指标ID (Parent Plan ID)']) : undefined,
                      entries: {}, 
                      objectStatus: {}
                  });
              }
          });

          setPlans(prev => {
              const prevMap = new Map(prev.map(p => [p.id, p]));
              newPlans.forEach(np => {
                  if (prevMap.has(np.id)) {
                      // Update metadata, preserve entries and objectStatus
                      const old = prevMap.get(np.id)!;
                      prevMap.set(np.id, { 
                          ...np, 
                          entries: old.entries, 
                          objectStatus: old.objectStatus 
                      });
                  } else {
                      prevMap.set(np.id, np);
                  }
              });
              return Array.from(prevMap.values());
          });
          
          // Clear input
          e.target.value = '';
          alert(`成功导入/更新 ${newPlans.length} 条考核计划`);
      };
      reader.readAsArrayBuffer(file);
  };

  // --- Render Helpers ---
  // 筛选计划
  const filteredPlans = useMemo(() => {
      return plans.filter(p => {
          // 1. 类型筛选
          if (filterType !== 'all' && p.level !== filterType) return false;
          
          // 2. 年份筛选
          if (filterYear !== 'all' && p.year !== filterYear) return false;

          // 3. 指标名称筛选
          if (filterMetric !== 'all' && p.metricName !== filterMetric) return false;

          // 4. 关键词筛选 (部门/人名/指标名/ID)
          if (filterKeyword.trim()) {
              const kw = filterKeyword.trim().toLowerCase();
              const inMetric = p.metricName.toLowerCase().includes(kw);
              const inTargets = p.targetObjects.some(obj => obj.toLowerCase().includes(kw));
              const inId = p.id.toLowerCase().includes(kw);
              return inMetric || inTargets || inId;
          }
          
          return true;
      });
  }, [plans, filterType, filterYear, filterMetric, filterKeyword]);

  // 获取所有唯一的指标名称用于筛选
  const uniqueMetrics = useMemo(() => {
      return Array.from(new Set(plans.map(p => p.metricName))).sort();
  }, [plans]);

  const activePlan = plans.find(p => p.id === activePlanId);
  const parentPlan = activePlan?.parentPlanId ? plans.find(p => p.id === activePlan.parentPlanId) : null;
  const periodKeys = activePlan ? generatePeriodKeys(activePlan.year, activePlan.assessmentPeriod) : [];
  
  const hasResignedObjects = activePlan?.targetObjects.some(obj => activePlan.objectStatus?.[obj] === 'resigned');

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* 左侧：计划列表 */}
      <div className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col gap-3">
            <div className="flex justify-between items-center">
                <h2 className="font-bold text-gray-800 dark:text-white">考核计划</h2>
                <div className="flex gap-1">
                    <button
                        onClick={handleExport}
                        className="text-gray-600 hover:bg-gray-100 p-1 rounded"
                        title="导出 Excel"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    <label className="text-gray-600 hover:bg-gray-100 p-1 rounded cursor-pointer" title="导入 Excel">
                        <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleImport} />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" transform="rotate(180 10 10)" />
                        </svg>
                    </label>
                    <button 
                        onClick={() => {
                            setDraftPlan({
                                year: new Date().getFullYear(),
                                level: 'department',
                                assessmentPeriod: 'quarterly',
                                statisticPeriod: 'monthly',
                                targetObjects: [],
                                entries: {},
                                parentPlanId: ''
                            });
                            setIsCreatorOpen(true);
                        }}
                        className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                        title="新建计划"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
            
            {/* 筛选区域 */}
            <div className="flex flex-col gap-2">
                    <div className="relative">
                        <input 
                            type="text"
                            className="w-full pl-8 pr-2 py-1.5 text-xs border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="搜索部门、人员..."
                            value={filterKeyword}
                            onChange={(e) => setFilterKeyword(e.target.value)}
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-2 top-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <select 
                        className="w-full py-1.5 px-2 text-xs border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={filterMetric}
                        onChange={(e) => setFilterMetric(e.target.value)}
                    >
                        <option value="all">所有指标项目</option>
                        {uniqueMetrics.map(metric => (
                            <option key={metric} value={metric}>{metric}</option>
                        ))}
                    </select>
                    <div className="flex gap-2">
                    <select 
                        className="w-full py-1.5 px-2 text-xs border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={filterYear}
                        onChange={(e) => setFilterYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    >
                        <option value="all">所有年份</option>
                        <option value="2024">2024年</option>
                        <option value="2025">2025年</option>
                        <option value="2026">2026年</option>
                    </select>
                    <select 
                        className="w-full py-1.5 px-2 text-xs border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as AssessmentLevel | 'all')}
                    >
                        <option value="all">全部层级</option>
                        <option value="company">公司级</option>
                        <option value="department">部门级</option>
                        <option value="employee">个人级</option>
                    </select>
                </div>
            </div>
        </div>
        <div className="flex-1 overflow-y-auto">
            {filteredPlans.map(plan => {
                const missingData = hasMissingData(plan);
                return (
                <div 
                    key={plan.id}
                    onClick={() => setActivePlanId(plan.id)}
                    className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${activePlanId === plan.id ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500' : ''}`}
                >
                    <div className="font-medium text-gray-900 dark:text-gray-100 flex justify-between items-start">
                        <div className="flex flex-col">
                            <span className="flex items-center gap-2">
                                {plan.metricName}
                                {missingData && (
                                    <span className="w-2 h-2 rounded-full bg-red-500" title="有过期待补录数据"></span>
                                )}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">ID: {plan.id}</span>
                        </div>
                        {activePlanId === plan.id && (
                            <span className="text-blue-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L7 12.586l7.293-7.293a1 1 0 011.414 1.414l-8 8z" clipRule="evenodd" />
                                </svg>
                            </span>
                        )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 flex justify-between">
                        <span>{plan.year}年</span>
                        <span>{plan.assessmentPeriod === 'monthly' ? '月考' : plan.assessmentPeriod === 'quarterly' ? '季考' : '年考'}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1 flex items-center justify-between">
                        <span>{plan.level === 'company' ? '公司级' : plan.level === 'department' ? '部门级' : '个人级'}</span>
                        <span className="truncate max-w-[100px]" title={plan.targetObjects.join(', ')}>
                            {plan.targetObjects.length > 0 ? (plan.targetObjects.length > 1 ? `${plan.targetObjects[0]}等${plan.targetObjects.length}个` : plan.targetObjects[0]) : ''}
                        </span>
                    </div>
                </div>
            );
            })}
            {filteredPlans.length === 0 && (
                <div className="p-8 text-center text-gray-400 text-sm">
                    {plans.length === 0 ? "暂无计划，请新建" : "未找到匹配的计划"}
                </div>
            )}
        </div>
      </div>

      {/* 右侧：填报区域 */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 overflow-hidden">
        {activePlan ? (
            <>
                <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center shadow-sm">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            {activePlan.metricName}
                            <span className="text-xs font-normal px-2 py-1 bg-gray-100 text-gray-600 rounded">
                                {activePlan.year}年度 · {activePlan.assessmentPeriod === 'monthly' ? '月度考核' : activePlan.assessmentPeriod === 'quarterly' ? '季度考核' : '年度考核'}
                            </span>
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            层级: {activePlan.level === 'company' ? '公司级' : activePlan.level === 'department' ? '部门级' : '个人级'} · 
                            对象: {activePlan.targetObjects.join(', ')}
                        </p>
                        {parentPlan && (
                            <div className="text-sm text-blue-600 mt-1 flex items-center gap-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                分解自父指标: {parentPlan.metricName} ({parentPlan.level === 'company' ? '公司级' : '部门级'})
                            </div>
                        )}
                    </div>
                    <button onClick={() => handleDeletePlan(activePlan.id)} className="text-red-500 text-sm hover:underline">删除计划</button>
                </div>

                <div className="flex-1 overflow-auto p-4">
                    {hasResignedObjects && (
                        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded text-sm flex items-start gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <strong>存在人员离职/空缺情况：</strong>
                                <p>检测到部分考核对象（如：{activePlan.targetObjects.filter(o => activePlan.objectStatus?.[o] === 'resigned').join(', ')}）已标记为离职或空缺。</p>
                                <p>请业务部门和HR部门及时调整指标额度，或将额度重新分配给其他接收人。</p>
                            </div>
                        </div>
                    )}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 dark:bg-gray-700 z-10 w-48">
                                        考核对象
                                    </th>
                                    {periodKeys.map(key => (
                                        <th key={key} colSpan={2} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200 dark:border-gray-600">
                                            {formatPeriodLabel(key, activePlan.assessmentPeriod)}
                                        </th>
                                    ))}
                                </tr>
                                <tr>
                                    <th className="sticky left-0 bg-gray-50 dark:bg-gray-700 z-10"></th>
                                    {periodKeys.map(key => (
                                        <React.Fragment key={key}>
                                            <th className="px-2 py-1 text-center text-[10px] text-gray-400 border-l border-gray-200 dark:border-gray-600">目标</th>
                                            <th className="px-2 py-1 text-center text-[10px] text-gray-400">完成</th>
                                        </React.Fragment>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {activePlan.targetObjects.map(obj => {
                                    const isResigned = activePlan.objectStatus?.[obj] === 'resigned';
                                    return (
                                        <tr key={obj}>
                                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] group ${isResigned ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'}`}>
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex flex-col">
                                                        <span>{obj}</span>
                                                        {isResigned && <span className="text-[10px] text-red-500">已离职/空缺</span>}
                                                    </div>
                                                    <button 
                                                        onClick={() => handleToggleObjectStatus(activePlan.id, obj)}
                                                        className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity ${isResigned ? 'text-green-600 hover:bg-green-100' : 'text-red-600 hover:bg-red-100'}`}
                                                        title={isResigned ? "标记为在职" : "标记为离职/空缺"}
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        {periodKeys.map(key => {
                                            const entry = activePlan.entries[obj]?.[key];
                                            const target = entry?.target ?? '';
                                            const actual = entry?.isOverridden ? entry.actualManual : (entry?.actualSystem ?? '');

                                            const isOverdue = isPeriodOverdue(activePlan.year, activePlan.assessmentPeriod, key);
                                            const isMissing = isOverdue && !isResigned && (actual === '' || actual === null || actual === undefined);
                                            
                                            return (
                                                <React.Fragment key={key}>
                                                    <td className="px-2 py-2 border-l border-gray-100 dark:border-gray-700">
                                                        <input 
                                                            className="w-full text-center text-xs border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none bg-transparent"
                                                            placeholder="-"
                                                            value={target}
                                                            onChange={(e) => handleUpdateEntry(activePlan.id, obj, key, 'target', e.target.value)}
                                                        />
                                                    </td>
                                                    <td className={`px-2 py-2 relative group ${isMissing ? 'bg-red-50 dark:bg-red-900/20' : ''}`}>
                                                        <input 
                                                            className={`w-full text-center text-xs border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none bg-transparent ${entry?.isOverridden ? 'text-amber-600 font-bold' : ''}`}
                                                            placeholder="-"
                                                            value={actual ?? ''}
                                                            onChange={(e) => handleUpdateEntry(activePlan.id, obj, key, 'actual', e.target.value)}
                                                        />
                                                        {entry?.isOverridden && (
                                                            <div 
                                                                className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-500 rounded-full cursor-pointer"
                                                                title="已手动修正，点击重置"
                                                                onClick={() => handleResetOverride(activePlan.id, obj, key)}
                                                            ></div>
                                                        )}
                                                        {isMissing && (
                                                            <div 
                                                                className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full pointer-events-none"
                                                                title="数据待补录"
                                                            ></div>
                                                        )}
                                                    </td>
                                                </React.Fragment>
                                            );
                                        })}
                                    </tr>
                                );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </>
        ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
                请在左侧选择或新建考核计划
            </div>
        )}
      </div>

      {/* 新建 Plan 模态框 */}
      {isCreatorOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                  <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">新建考核计划</h3>
                  
                  <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">考核年份</label>
                              <select 
                                  className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                                  value={draftPlan.year}
                                  onChange={e => setDraftPlan({...draftPlan, year: Number(e.target.value)})}
                              >
                                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                          </div>
                          <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">考核层级</label>
                                <select 
                                    className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                                    value={draftPlan.level}
                                    onChange={e => setDraftPlan({...draftPlan, level: e.target.value as AssessmentLevel, targetObjects: []})}
                                >
                                    <option value="company">公司级</option>
                                    <option value="department">部门级</option>
                                    <option value="employee">个人级</option>
                                </select>
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">选择指标项目</label>
                          <select 
                              className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                              value={draftPlan.metricName || ''}
                              onChange={e => setDraftPlan({...draftPlan, metricName: e.target.value})}
                          >
                              <option value="">-- 请选择 --</option>
                              {metricLib.map(m => (
                                  <option key={m.name} value={m.name}>{m.name} ({m.defaultUnit === 'percentage' ? '%' : m.defaultUnit === 'currency' ? '¥' : '值'})</option>
                              ))}
                          </select>
                      </div>

                      {/* 父指标选择 (分解指标) */}
                      {(draftPlan.level === 'department' || draftPlan.level === 'employee') && (
                          <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  关联父指标 (分解来源)
                              </label>
                              <select 
                                  className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                                  value={draftPlan.parentPlanId || ''}
                                  onChange={e => setDraftPlan({...draftPlan, parentPlanId: e.target.value})}
                              >
                                  <option value="">-- 无 (独立指标) --</option>
                                  {plans.filter(p => 
                                      p.year === draftPlan.year && 
                                      (draftPlan.level === 'department' ? p.level === 'company' : p.level === 'department')
                                  ).map(p => (
                                      <option key={p.id} value={p.id}>
                                          {p.metricName} ({p.level === 'company' ? '公司级' : '部门级'})
                                      </option>
                                  ))}
                              </select>
                              <p className="text-xs text-gray-500 mt-1">选择父指标后，本指标将作为其分解指标。</p>
                          </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">考核周期</label>
                              <select 
                                  className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                                  value={draftPlan.assessmentPeriod}
                                  onChange={e => setDraftPlan({...draftPlan, assessmentPeriod: e.target.value as PeriodType})}
                              >
                                  <option value="yearly">年度考核</option>
                                  <option value="quarterly">季度考核</option>
                                  <option value="monthly">月度考核</option>
                              </select>
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">统计周期</label>
                              <select 
                                  className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"
                                  value={draftPlan.statisticPeriod}
                                  onChange={e => setDraftPlan({...draftPlan, statisticPeriod: e.target.value as PeriodType})}
                              >
                                  <option value="yearly">年度</option>
                                  <option value="quarterly">季度</option>
                                  <option value="monthly">月度</option>
                              </select>
                          </div>
                      </div>

                      <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              选择考核对象 ({draftPlan.level === 'company' ? '公司' : draftPlan.level === 'department' ? '部门' : '员工'})
                          </label>
                          <div className="border rounded p-3 max-h-40 overflow-y-auto dark:bg-gray-700 dark:border-gray-600">
                              {draftPlan.level === 'company' ? (
                                  <label className="flex items-center gap-2">
                                      <input 
                                          type="checkbox" 
                                          checked={draftPlan.targetObjects?.includes('公司')}
                                          onChange={e => {
                                              if (e.target.checked) setDraftPlan({...draftPlan, targetObjects: ['公司']});
                                              else setDraftPlan({...draftPlan, targetObjects: []});
                                          }}
                                      />
                                      公司整体
                                  </label>
                              ) : draftPlan.level === 'department' ? (
                                  DEPARTMENTS.map(d => (
                                      <label key={d} className="flex items-center gap-2 mb-1">
                                          <input 
                                              type="checkbox"
                                              checked={draftPlan.targetObjects?.includes(d)}
                                              onChange={e => {
                                                  const current = draftPlan.targetObjects || [];
                                                  if (e.target.checked) setDraftPlan({...draftPlan, targetObjects: [...current, d]});
                                                  else setDraftPlan({...draftPlan, targetObjects: current.filter(x => x !== d)});
                                              }}
                                          />
                                          {d}
                                      </label>
                                  ))
                              ) : (
                                  // 个人级：显示所有员工（实际应按部门分组，这里简化）
                                  Object.entries(EMPLOYEES).map(([dept, emps]) => (
                                      <div key={dept} className="mb-2">
                                          <div className="text-xs font-bold text-gray-500 mb-1">{dept}</div>
                                          <div className="pl-2 grid grid-cols-2 gap-1">
                                              {emps.map(emp => (
                                                  <label key={emp} className="flex items-center gap-2">
                                                      <input 
                                                          type="checkbox"
                                                          checked={draftPlan.targetObjects?.includes(emp)}
                                                          onChange={e => {
                                                              const current = draftPlan.targetObjects || [];
                                                              if (e.target.checked) setDraftPlan({...draftPlan, targetObjects: [...current, emp]});
                                                              else setDraftPlan({...draftPlan, targetObjects: current.filter(x => x !== emp)});
                                                          }}
                                                      />
                                                      {emp}
                                                  </label>
                                              ))}
                                          </div>
                                      </div>
                                  ))
                              )}
                          </div>
                      </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                      <button 
                          onClick={() => setIsCreatorOpen(false)}
                          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                      >
                          取消
                      </button>
                      <button 
                          onClick={handleCreatePlan}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                      >
                          创建计划
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default PerformanceAssessmentSystem;
