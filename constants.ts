import React from 'react';
import type { Kpi, DetailedPerformanceData, MonthlyPerformance, SalesFunnel, FinancialReportData, TimelinessScatterData, HierarchyNode, CustomerFunnelStage, SalespersonPerformanceSummary, MaterialFunnelStage, MonthlyTimelinessData } from './types';

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
// FIX: Corrected SVG attribute casing from strokeLinecap to strokeLineCap and strokeLinejoin to strokeLineJoin.
const ChartBarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 1.5, stroke: "currentColor", ...props },
        React.createElement('path', { strokeLineCap: "round", strokeLineJoin: "round", d: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" })
    )
);

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
// FIX: Corrected SVG attribute casing from strokeLinecap to strokeLineCap and strokeLinejoin to strokeLineJoin.
const CurrencyDollarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 1.5, stroke: "currentColor", ...props },
        React.createElement('path', { strokeLineCap: "round", strokeLineJoin: "round", d: "M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182.79-.621 1.672-.621 2.462 0L12 9.75M12 6v12" })
    )
);

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
// FIX: Corrected SVG attribute casing from strokeLinecap to strokeLineCap and strokeLinejoin to strokeLineJoin.
const UserGroupIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 1.5, stroke: "currentColor", ...props },
        React.createElement('path', { strokeLineCap: "round", strokeLineJoin: "round", d: "M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m-7.284.14A2.25 2.25 0 0 1 5.168 15.75a2.25 2.25 0 0 1 2.25-2.25a2.25 2.25 0 0 1 2.25 2.25c0 .412-.116.804-.32 1.14M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19.5 10.5c0 .414-.116.805-.32 1.14a5.942 5.942 0 0 0-1.1 1.255a2.25 2.25 0 0 1-3.412 0l-1.1-1.255a5.942 5.942 0 0 0-.32-1.14A3 3 0 0 1 18 7.5a3 3 0 0 1 1.5 5.513Z" })
    )
);

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
// FIX: Corrected SVG attribute casing from strokeLinecap to strokeLineCap and strokeLinejoin to strokeLineJoin.
const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    React.createElement('svg', { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: 1.5, stroke: "currentColor", ...props },
        React.createElement('path', { strokeLineCap: "round", strokeLineJoin: "round", d: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" })
    )
);

// FIX: Replaced JSX with React.createElement to be valid in a .ts file.
export const kpiData: Kpi[] = [
    {
      title: '总实际业绩',
      value: '29,484,796',
      change: '+15.2% vs LY',
      icon: React.createElement(CurrencyDollarIcon, { className: "w-8 h-8 text-blue-500" })
    },
    {
      title: '总指标金额',
      value: '29,191,895',
      change: '100% of Plan',
      icon: React.createElement(ChartBarIcon, { className: "w-8 h-8 text-green-500" })
    },
    {
      title: '平均完成率',
      value: '175.3%',
      change: '-5.8% vs LY',
      icon: React.createElement(CheckCircleIcon, { className: "w-8 h-8 text-yellow-500" })
    },
    {
      title: '总客户数',
      value: '18',
      change: '+3 active',
      icon: React.createElement(UserGroupIcon, { className: "w-8 h-8 text-indigo-500" })
    }
];

export const detailedPerformanceData: DetailedPerformanceData[] = [
  { id: 1, customerCode: 'C10000673', customerName: '富加宜电子（南通）有限公司', customerLevel: '部门级', salesperson: '王维', department: '大客户部', currentOrderAmount: 582040, currentPerformanceTarget: 483333, currentActualCompletion: 1005898, currentCompletionRate: '208 %', currentPerformanceShare: '18.55 %', lastYearCompletion: 449691, thisYearComparison: 556208, fullYearPerformanceTarget: 5799996, fullYearActualCompletion: 15662399, fullYearSalesQuantity: 43976813, fullYearCompletionRate: '268.9 %', undeliveredAmount: 2980520 },
  { id: 2, customerCode: 'C10011151', customerName: '安费诺高速技术（南通）有限公司', customerLevel: null, salesperson: '王维', department: '大客户部', currentOrderAmount: 311338, currentPerformanceTarget: 162786, currentActualCompletion: 579910, currentCompletionRate: '356 %', currentPerformanceShare: '10.69 %', lastYearCompletion: 122647, thisYearComparison: 457263, fullYearPerformanceTarget: 1953432, fullYearActualCompletion: 10120272, fullYearSalesQuantity: 68561208, fullYearCompletionRate: '499.1 %', undeliveredAmount: 1400140 },
  { id: 3, customerCode: 'C10001161', customerName: 'Amphenol TCS Mex..', customerLevel: null, salesperson: '王维', department: '大客户部', currentOrderAmount: 4165, currentPerformanceTarget: 83333, currentActualCompletion: 450067, currentCompletionRate: '540 %', currentPerformanceShare: '8.303 %', lastYearCompletion: 5300, thisYearComparison: 444767, fullYearPerformanceTarget: 999996, fullYearActualCompletion: 2580681, fullYearSalesQuantity: 6021630, fullYearCompletionRate: '258.0 %', undeliveredAmount: 471695 },
  { id: 4, customerCode: 'C10020764', customerName: '安费诺永亿（海盐）通讯电子有限公..', customerLevel: null, salesperson: '王维', department: '大客户部', currentOrderAmount: 383916, currentPerformanceTarget: 0, currentActualCompletion: 288802, currentCompletionRate: 'N/A', currentPerformanceShare: '5.328 %', lastYearCompletion: 0, thisYearComparison: 288802, fullYearPerformanceTarget: 0, fullYearActualCompletion: 5209293, fullYearSalesQuantity: 37626420, fullYearCompletionRate: 'N/A', undeliveredAmount: 513228 },
  { id: 5, customerCode: 'C10008994', customerName: '苏州巴布机电设备有限公司', customerLevel: null, salesperson: '徐骏', department: '业务开发部', currentOrderAmount: 0, currentPerformanceTarget: 120833, currentActualCompletion: 241290, currentCompletionRate: '200 %', currentPerformanceShare: '4.451 %', lastYearCompletion: 0, thisYearComparison: 241290, fullYearPerformanceTarget: 1449996, fullYearActualCompletion: 1685010, fullYearSalesQuantity: 1260000, fullYearCompletionRate: '116.2 %', undeliveredAmount: 0 },
  { id: 6, customerCode: 'C10009235', customerName: '宁波中车时代传感技术有限..', customerLevel: '公司级', salesperson: '方丽', department: '数字营销部', currentOrderAmount: 630395, currentPerformanceTarget: 0, currentActualCompletion: 217650, currentCompletionRate: 'N/A', currentPerformanceShare: '4.015 %', lastYearCompletion: 0, thisYearComparison: 217650, fullYearPerformanceTarget: 0, fullYearActualCompletion: 217650, fullYearSalesQuantity: 3950, fullYearCompletionRate: 'N/A', undeliveredAmount: 426645 },
  { id: 7, customerCode: 'C10021643', customerName: 'Triton a Molex S..', customerLevel: null, salesperson: '王维', department: '大客户部', currentOrderAmount: 0, currentPerformanceTarget: 0, currentActualCompletion: 206686, currentCompletionRate: 'N/A', currentPerformanceShare: '3.813 %', lastYearCompletion: 0, thisYearComparison: 206686, fullYearPerformanceTarget: 0, fullYearActualCompletion: 493512, fullYearSalesQuantity: 615840, fullYearCompletionRate: 'N/A', undeliveredAmount: 513437 },
  { id: 8, customerCode: 'C10010423', customerName: '克诺尔车辆设备(苏州)有..', customerLevel: '公司级', salesperson: '王向阳', department: '大客户部', currentOrderAmount: 61341, currentPerformanceTarget: 287354, currentActualCompletion: 147633, currentCompletionRate: '51 %', currentPerformanceShare: '2.723 %', lastYearCompletion: 215214, thisYearComparison: -67582, fullYearPerformanceTarget: 3448248, fullYearActualCompletion: 4482210, fullYearSalesQuantity: 2580996, fullYearCompletionRate: '129.9 %', undeliveredAmount: 640057 },
  { id: 9, customerCode: 'C10010620', customerName: '克诺尔南口供风设备（北京..', customerLevel: '公司级', salesperson: '王向阳', department: '大客户部', currentOrderAmount: 71162, currentPerformanceTarget: 86258, currentActualCompletion: 135911, currentCompletionRate: '158 %', currentPerformanceShare: '2.507 %', lastYearCompletion: 6726, thisYearComparison: 129185, fullYearPerformanceTarget: 1035096, fullYearActualCompletion: 905064, fullYearSalesQuantity: 79883, fullYearCompletionRate: '87.43 %', undeliveredAmount: 155628 },
  { id: 10, customerCode: 'C10013052', customerName: '宜讯汽车装备（上海）有限公司', customerLevel: null, salesperson: '沈华', department: '业务开发部', currentOrderAmount: 101314, currentPerformanceTarget: 115000, currentActualCompletion: 107564, currentCompletionRate: '94 %', currentPerformanceShare: '1.984 %', lastYearCompletion: 87540, thisYearComparison: 20024, fullYearPerformanceTarget: 1380000, fullYearActualCompletion: 515295, fullYearSalesQuantity: 12600, fullYearCompletionRate: '37.34 %', undeliveredAmount: 0 },
  { id: 11, customerCode: 'C10009857', customerName: 'Huber+Suhner AG', customerLevel: null, salesperson: '沈华', department: '业务开发部', currentOrderAmount: 54600, currentPerformanceTarget: 19167, currentActualCompletion: 95001, currentCompletionRate: '496 %', currentPerformanceShare: '1.752 %', lastYearCompletion: 47305, thisYearComparison: 47696, fullYearPerformanceTarget: 230004, fullYearActualCompletion: 489158, fullYearSalesQuantity: 108064, fullYearCompletionRate: '212.6 %', undeliveredAmount: 56050 },
  { id: 12, customerCode: 'C10004499', customerName: '宁波市佳溪电气有限公司', customerLevel: null, salesperson: '沈华', department: '业务开发部', currentOrderAmount: 54322, currentPerformanceTarget: 83333, currentActualCompletion: 88672, currentCompletionRate: '106 %', currentPerformanceShare: '1.635 %', lastYearCompletion: 44707, thisYearComparison: 43965, fullYearPerformanceTarget: 999996, fullYearActualCompletion: 704784, fullYearSalesQuantity: 857215, fullYearCompletionRate: '70.21 %', undeliveredAmount: 72989 },
  { id: 13, customerCode: 'C10005978', customerName: '苏州丰联精密制造有限公司', customerLevel: null, salesperson: '沈华', department: '业务开发部', currentOrderAmount: 43979, currentPerformanceTarget: 18333, currentActualCompletion: 84604, currentCompletionRate: '461 %', currentPerformanceShare: '1.560 %', lastYearCompletion: 0, thisYearComparison: 84604, fullYearPerformanceTarget: 219996, fullYearActualCompletion: 685294, fullYearSalesQuantity: 36253, fullYearCompletionRate: '311.5 %', undeliveredAmount: 17584 },
  { id: 14, customerCode: 'C10000168', customerName: '赛默飞世尔（上海）仪器有..', customerLevel: '公司级', salesperson: '沈华', department: '业务开发部', currentOrderAmount: 35399, currentPerformanceTarget: 198333, currentActualCompletion: 74359, currentCompletionRate: '37 %', currentPerformanceShare: '1.371 %', lastYearCompletion: 242014, thisYearComparison: -167655, fullYearPerformanceTarget: 2379996, fullYearActualCompletion: 2126315, fullYearSalesQuantity: 1897227, fullYearCompletionRate: '88.26 %', undeliveredAmount: 243042 },
  { id: 15, customerCode: 'C10013913', customerName: '南通佳腾精密模具有限公司', customerLevel: null, salesperson: '王维', department: '大客户部', currentOrderAmount: 271367, currentPerformanceTarget: 166667, currentActualCompletion: 63962, currentCompletionRate: '38 %', currentPerformanceShare: '1.180 %', lastYearCompletion: 252478, thisYearComparison: -188516, fullYearPerformanceTarget: 2000004, fullYearActualCompletion: 4403452, fullYearSalesQuantity: 17092128, fullYearCompletionRate: '219.0 %', undeliveredAmount: 471038 },
  { id: 16, customerCode: 'C10020723', customerName: '河北汇硕能源装备有限公司', customerLevel: null, salesperson: '相海滨', department: '数字营销部', currentOrderAmount: 9112, currentPerformanceTarget: 0, currentActualCompletion: 57068, currentCompletionRate: 'N/A', currentPerformanceShare: '1.052 %', lastYearCompletion: 0, thisYearComparison: 57068, fullYearPerformanceTarget: 0, fullYearActualCompletion: 234804, fullYearSalesQuantity: 14540, fullYearCompletionRate: 'N/A', undeliveredAmount: 40548 },
  { id: 17, customerCode: 'C10008527', customerName: '瑞族（常州）特殊部件有限公司', customerLevel: null, salesperson: '王向阳', department: '大客户部', currentOrderAmount: 0, currentPerformanceTarget: 50746, currentActualCompletion: 48455, currentCompletionRate: '95 %', currentPerformanceShare: '.8939 %', lastYearCompletion: 32120, thisYearComparison: 16335, fullYearPerformanceTarget: 608952, fullYearActualCompletion: 293060, fullYearSalesQuantity: 1235843, fullYearCompletionRate: '48.12 %', undeliveredAmount: 4881 },
  { id: 18, customerCode: 'C10003825', customerName: '苏州工业园区景致电子电器有限公司', customerLevel: null, salesperson: '项王亭', department: '业务开发部', currentOrderAmount: 38279, currentPerformanceTarget: 3333, currentActualCompletion: 47413, currentCompletionRate: '1,423 %', currentPerformanceShare: '.8747 %', lastYearCompletion: 6641, thisYearComparison: 40772, fullYearPerformanceTarget: 39996, fullYearActualCompletion: 578159, fullYearSalesQuantity: 1046435, fullYearCompletionRate: '1442. %', undeliveredAmount: 24551 },
];

export const salespersonPerformanceData: SalespersonPerformanceSummary[] = [
    { id: 1, salesperson: '王维', department: '大客户部', currentOrderAmount: 3163798, currentPerformanceTarget: 1878074, currentActualCompletion: 3629407, currentCompletionRate: '193.25 %', lastYearCompletion: 1838950, thisYearComparison: 1790457, customersTarget: 30, customersActual: 22, fullYearPerformanceTarget: 22536888, fullYearActualCompletion: 47932061, fullYearCompletionRate: '212.68 %', undeliveredAmount: 8397524 },
    { id: 2, salesperson: '沈华', department: '大客户部', currentOrderAmount: 891109, currentPerformanceTarget: 2630202, currentActualCompletion: 878040, currentCompletionRate: '33.38 %', lastYearCompletion: 1823181, thisYearComparison: -945141, customersTarget: 43, customersActual: 22, fullYearPerformanceTarget: 31562424, fullYearActualCompletion: 19709768, fullYearCompletionRate: '62.45 %', undeliveredAmount: 2644924 },
    { id: 3, salesperson: '顾敏', department: '大客户部', currentOrderAmount: 1080821, currentPerformanceTarget: 1032103, currentActualCompletion: 466635, currentCompletionRate: '45.21 %', lastYearCompletion: 996376, thisYearComparison: -529741, customersTarget: 47, customersActual: 22, fullYearPerformanceTarget: 12385236, fullYearActualCompletion: 10561777, fullYearCompletionRate: '85.28 %', undeliveredAmount: 2397174 },
    { id: 4, salesperson: '王向阳', department: '大客户部', currentOrderAmount: 418316, currentPerformanceTarget: 1169897, currentActualCompletion: 464922, currentCompletionRate: '39.74 %', lastYearCompletion: 789454, thisYearComparison: -324532, customersTarget: 26, customersActual: 12, fullYearPerformanceTarget: 14038764, fullYearActualCompletion: 10627195, fullYearCompletionRate: '75.70 %', undeliveredAmount: 1708004 },
    { id: 5, salesperson: '徐骏', department: '业务开发部', currentOrderAmount: 397930, currentPerformanceTarget: 1059268, currentActualCompletion: 450778, currentCompletionRate: '42.56 %', lastYearCompletion: 237094, thisYearComparison: 213684, customersTarget: 36, customersActual: 16, fullYearPerformanceTarget: 12711216, fullYearActualCompletion: 5196584, fullYearCompletionRate: '40.88 %', undeliveredAmount: 1360642 },
    { id: 6, salesperson: '项王亭', department: '大客户部', currentOrderAmount: 531244, currentPerformanceTarget: 595022, currentActualCompletion: 174914, currentCompletionRate: '29.40 %', lastYearCompletion: 504420, thisYearComparison: -329506, customersTarget: 25, customersActual: 11, fullYearPerformanceTarget: 7140264, fullYearActualCompletion: 5699207, fullYearCompletionRate: '79.82 %', undeliveredAmount: 715633 },
    { id: 7, salesperson: '林艳', department: '大客户部', currentOrderAmount: 278296, currentPerformanceTarget: 383224, currentActualCompletion: 104701, currentCompletionRate: '27.32 %', lastYearCompletion: 460934, thisYearComparison: -356233, customersTarget: 22, customersActual: 8, fullYearPerformanceTarget: 4598688, fullYearActualCompletion: 4036271, fullYearCompletionRate: '87.77 %', undeliveredAmount: 406883 },
    { id: 8, salesperson: '相海滨', department: '业务开发部', currentOrderAmount: 38033, currentPerformanceTarget: 353163, currentActualCompletion: 102417, currentCompletionRate: '29 %', lastYearCompletion: 110855, thisYearComparison: -8438, customersTarget: 25, customersActual: 5, fullYearPerformanceTarget: 4237956, fullYearActualCompletion: 1503650, fullYearCompletionRate: '35.48 %', undeliveredAmount: 97356 },
    { id: 9, salesperson: '赵曼', department: '数字营销部', currentOrderAmount: 95109, currentPerformanceTarget: 269830, currentActualCompletion: 94737, currentCompletionRate: '35.11 %', lastYearCompletion: 243338, thisYearComparison: -148601, customersTarget: 230, customersActual: 29, fullYearPerformanceTarget: 3237960, fullYearActualCompletion: 2260540, fullYearCompletionRate: '69.81 %', undeliveredAmount: 527555 },
    { id: 10, salesperson: '邱宇', department: '数字营销部', currentOrderAmount: 91829, currentPerformanceTarget: 190903, currentActualCompletion: 91569, currentCompletionRate: '47.97 %', lastYearCompletion: 170259, thisYearComparison: -78690, customersTarget: 255, customersActual: 20, fullYearPerformanceTarget: 2290836, fullYearActualCompletion: 1688799, fullYearCompletionRate: '73.72 %', undeliveredAmount: 209136 },
    { id: 11, salesperson: '方丽', department: '大客户部', currentOrderAmount: 860422, currentPerformanceTarget: 464956, currentActualCompletion: 85350, currentCompletionRate: '18.36 %', lastYearCompletion: 648470, thisYearComparison: -563120, customersTarget: 8, customersActual: 8, fullYearPerformanceTarget: 5579472, fullYearActualCompletion: 5232330, fullYearCompletionRate: '93.78 %', undeliveredAmount: 1470068 },
    { id: 12, salesperson: '庄晨光', department: '业务开发部', currentOrderAmount: 25238, currentPerformanceTarget: 586251, currentActualCompletion: 81606, currentCompletionRate: '13.92 %', lastYearCompletion: 190734, thisYearComparison: -109128, customersTarget: 22, customersActual: 7, fullYearPerformanceTarget: 7035012, fullYearActualCompletion: 1835798, fullYearCompletionRate: '26.10 %', undeliveredAmount: 99529 },
];

export const monthlyPerformanceData: MonthlyPerformance[] = [
    { month: '一月', targetRevenue: 5000000, actualRevenue: 4800000, revenueDiff: -200000, grossProfitDiff: -150000, completionRate: '96%', lastYearSamePeriod: 4500000, lastYearDiff: 300000, deductedGrossProfit: 1200000, grossProfitRate: 25, targetGrossProfit: null, grossProfitTarget: 24, grossProfitCompletion: 104, customerCount: 20, materialCount: 150, salespersonCount: 5, avgSalePrice: '3200元/件', topContributor: '王维', reviewStatus: '已审核' },
    { month: '二月', targetRevenue: 5200000, actualRevenue: 5500000, revenueDiff: 300000, grossProfitDiff: 250000, completionRate: '105.8%', lastYearSamePeriod: 4800000, lastYearDiff: 700000, deductedGrossProfit: 1400000, grossProfitRate: 25.5, targetGrossProfit: null, grossProfitTarget: 24, grossProfitCompletion: 106, customerCount: 22, materialCount: 155, salespersonCount: 5, avgSalePrice: '3500元/件', topContributor: '徐骏', reviewStatus: '已审核' },
    { month: '三月', targetRevenue: 6000000, actualRevenue: 6100000, revenueDiff: 100000, grossProfitDiff: 80000, completionRate: '101.7%', lastYearSamePeriod: 5500000, lastYearDiff: 600000, deductedGrossProfit: 1550000, grossProfitRate: 25.4, targetGrossProfit: null, grossProfitTarget: 25, grossProfitCompletion: 101.6, customerCount: 25, materialCount: 160, salespersonCount: 6, avgSalePrice: '3400元/件', topContributor: '王维', reviewStatus: '已审核' },
    { month: '四月', targetRevenue: 5800000, actualRevenue: 5700000, revenueDiff: -100000, grossProfitDiff: -80000, completionRate: '98.3%', lastYearSamePeriod: 5600000, lastYearDiff: 100000, deductedGrossProfit: 1450000, grossProfitRate: 25.4, targetGrossProfit: null, grossProfitTarget: 25, grossProfitCompletion: 101.6, customerCount: 24, materialCount: 162, salespersonCount: 6, avgSalePrice: '3300元/件', topContributor: '沈华', reviewStatus: '已审核' },
    { month: '五月', targetRevenue: 6200000, actualRevenue: 6500000, revenueDiff: 300000, grossProfitDiff: 280000, completionRate: '104.8%', lastYearSamePeriod: 6000000, lastYearDiff: 500000, deductedGrossProfit: 1650000, grossProfitRate: 25.4, targetGrossProfit: null, grossProfitTarget: 25, grossProfitCompletion: 101.6, customerCount: 26, materialCount: 165, salespersonCount: 6, avgSalePrice: '3600元/件', topContributor: '王维', reviewStatus: '已审核' },
    { month: '六月', targetRevenue: 6800000, actualRevenue: 7000000, revenueDiff: 200000, grossProfitDiff: 180000, completionRate: '102.9%', lastYearSamePeriod: 6500000, lastYearDiff: 500000, deductedGrossProfit: 1800000, grossProfitRate: 25.7, targetGrossProfit: null, grossProfitTarget: 25, grossProfitCompletion: 102.8, customerCount: 28, materialCount: 170, salespersonCount: 7, avgSalePrice: '3700元/件', topContributor: '王向阳', reviewStatus: '已审核' },
    { month: '七月', targetRevenue: 7400000, actualRevenue: 7200000, revenueDiff: -200000, grossProfitDiff: -150000, completionRate: '97.3%', lastYearSamePeriod: 6800000, lastYearDiff: 400000, deductedGrossProfit: 1900000, grossProfitRate: 26.4, targetGrossProfit: null, grossProfitTarget: 26, grossProfitCompletion: 101.5, customerCount: 27, materialCount: 172, salespersonCount: 7, avgSalePrice: '3800元/件', topContributor: '方丽', reviewStatus: '已审核' },
    { month: '八月', targetRevenue: 7000000, actualRevenue: 6800000, revenueDiff: -200000, grossProfitDiff: -180000, completionRate: '97.1%', lastYearSamePeriod: 7000000, lastYearDiff: -200000, deductedGrossProfit: 1750000, grossProfitRate: 25.7, targetGrossProfit: null, grossProfitTarget: 26, grossProfitCompletion: 98.8, customerCount: 28, materialCount: 175, salespersonCount: 7, avgSalePrice: '3600元/件', topContributor: '王维', reviewStatus: '已审核' },
    { month: '九月', targetRevenue: 7400000, actualRevenue: 7600000, revenueDiff: 200000, grossProfitDiff: 250000, completionRate: '102.7%', lastYearSamePeriod: 7200000, lastYearDiff: 400000, deductedGrossProfit: 2000000, grossProfitRate: 26.3, targetGrossProfit: null, grossProfitTarget: 26, grossProfitCompletion: 101.2, customerCount: 30, materialCount: 180, salespersonCount: 8, avgSalePrice: '3900元/件', topContributor: '徐骏', reviewStatus: '已审核' },
    { month: '十月', targetRevenue: 7800000, actualRevenue: 8000000, revenueDiff: 200000, grossProfitDiff: 220000, completionRate: '102.6%', lastYearSamePeriod: 7500000, lastYearDiff: 500000, deductedGrossProfit: 2200000, grossProfitRate: 27.5, targetGrossProfit: null, grossProfitTarget: 27, grossProfitCompletion: 101.9, customerCount: 32, materialCount: 185, salespersonCount: 8, avgSalePrice: '4000元/件', topContributor: '王维', reviewStatus: '已审核' },
    { month: '十一月', targetRevenue: 8200000, actualRevenue: 8500000, revenueDiff: 300000, grossProfitDiff: 280000, completionRate: '103.7%', lastYearSamePeriod: 8000000, lastYearDiff: 500000, deductedGrossProfit: 2400000, grossProfitRate: 28.2, targetGrossProfit: null, grossProfitTarget: 28, grossProfitCompletion: 100.7, customerCount: 33, materialCount: 190, salespersonCount: 8, avgSalePrice: '4100元/件', topContributor: '沈华', reviewStatus: '已审核' },
    { month: '十二月', targetRevenue: 8800000, actualRevenue: 9000000, revenueDiff: 200000, grossProfitDiff: 250000, completionRate: '102.3%', lastYearSamePeriod: 8800000, lastYearDiff: 200000, deductedGrossProfit: 2600000, grossProfitRate: 28.9, targetGrossProfit: null, grossProfitTarget: 28, grossProfitCompletion: 103.2, customerCount: 35, materialCount: 200, salespersonCount: 8, avgSalePrice: '4200元/件', topContributor: '王维', reviewStatus: '已审核' },
];

export const customerFunnelData: {
  [month: string]: {
    [department: string]: CustomerFunnelStage[];
  };
} = {
  '一月': {
    '全部': [
      { name: '新增客户', value: 100, fill: '#8884d8' },
      { name: '商机客户', value: 80, fill: '#83a6ed' },
      { name: '询价客户', value: 65, fill: '#8dd1e1' },
      { name: '报价客户', value: 50, fill: '#82ca9d' },
      { name: '成交客户', value: 30, fill: '#a4de6c' },
    ],
    '大客户部': [
      { name: '新增客户', value: 40, fill: '#8884d8' },
      { name: '商机客户', value: 35, fill: '#83a6ed' },
      { name: '询价客户', value: 30, fill: '#8dd1e1' },
      { name: '报价客户', value: 25, fill: '#82ca9d' },
      { name: '成交客户', value: 15, fill: '#a4de6c' },
    ],
    '业务开发部': [
      { name: '新增客户', value: 35, fill: '#8884d8' },
      { name: '商机客户', value: 25, fill: '#83a6ed' },
      { name: '询价客户', value: 20, fill: '#8dd1e1' },
      { name: '报价客户', value: 15, fill: '#82ca9d' },
      { name: '成交客户', value: 10, fill: '#a4de6c' },
    ],
    '数字营销部': [
      { name: '新增客户', value: 25, fill: '#8884d8' },
      { name: '商机客户', value: 20, fill: '#83a6ed' },
      { name: '询价客户', value: 15, fill: '#8dd1e1' },
      { name: '报价客户', value: 10, fill: '#82ca9d' },
      { name: '成交客户', value: 5, fill: '#a4de6c' },
    ]
  },
  '二月': {
    '全部': [
      { name: '新增客户', value: 120, fill: '#8884d8' },
      { name: '商机客户', value: 95, fill: '#83a6ed' },
      { name: '询价客户', value: 75, fill: '#8dd1e1' },
      { name: '报价客户', value: 60, fill: '#82ca9d' },
      { name: '成交客户', value: 40, fill: '#a4de6c' },
    ],
    '大客户部': [
      { name: '新增客户', value: 50, fill: '#8884d8' },
      { name: '商机客户', value: 42, fill: '#83a6ed' },
      { name: '询价客户', value: 35, fill: '#8dd1e1' },
      { name: '报价客户', value: 30, fill: '#82ca9d' },
      { name: '成交客户', value: 20, fill: '#a4de6c' },
    ],
    '业务开发部': [
      { name: '新增客户', value: 40, fill: '#8884d8' },
      { name: '商机客户', value: 30, fill: '#83a6ed' },
      { name: '询价客户', value: 25, fill: '#8dd1e1' },
      { name: '报价客户', value: 20, fill: '#82ca9d' },
      { name: '成交客户', value: 12, fill: '#a4de6c' },
    ],
    '数字营销部': [
      { name: '新增客户', value: 30, fill: '#8884d8' },
      { name: '商机客户', value: 23, fill: '#83a6ed' },
      { name: '询价客户', value: 15, fill: '#8dd1e1' },
      { name: '报价客户', value: 10, fill: '#82ca9d' },
      { name: '成交客户', value: 8, fill: '#a4de6c' },
    ]
  },
    '三月': {
    '全部': [
      { name: '新增客户', value: 150, fill: '#8884d8' },
      { name: '商机客户', value: 120, fill: '#83a6ed' },
      { name: '询价客户', value: 100, fill: '#8dd1e1' },
      { name: '报价客户', value: 80, fill: '#82ca9d' },
      { name: '成交客户', value: 55, fill: '#a4de6c' },
    ],
    '大客户部': [
      { name: '新增客户', value: 60, fill: '#8884d8' },
      { name: '商机客户', value: 50, fill: '#83a6ed' },
      { name: '询价客户', value: 45, fill: '#8dd1e1' },
      { name: '报价客户', value: 35, fill: '#82ca9d' },
      { name: '成交客户', value: 25, fill: '#a4de6c' },
    ],
    '业务开发部': [
      { name: '新增客户', value: 50, fill: '#8884d8' },
      { name: '商机客户', value: 40, fill: '#83a6ed' },
      { name: '询价客户', value: 30, fill: '#8dd1e1' },
      { name: '报价客户', value: 25, fill: '#82ca9d' },
      { name: '成交客户', value: 18, fill: '#a4de6c' },
    ],
    '数字营销部': [
      { name: '新增客户', value: 40, fill: '#8884d8' },
      { name: '商机客户', value: 30, fill: '#83a6ed' },
      { name: '询价客户', value: 25, fill: '#8dd1e1' },
      { name: '报价客户', value: 20, fill: '#82ca9d' },
      { name: '成交客户', value: 12, fill: '#a4de6c' },
    ]
  }
};

export const materialFunnelData: {
  [month: string]: {
    [department: string]: MaterialFunnelStage[];
  };
} = {
  '一月': {
    '全部': [
      { name: '新增临时', value: 500, fill: '#ffc658' },
      { name: '商机物料', value: 400, fill: '#ffab00' },
      { name: '询价物料', value: 320, fill: '#ff9209' },
      { name: '报价物料', value: 250, fill: '#ff7d00' },
      { name: '转正物料', value: 180, fill: '#f56c02' },
      { name: '成交物料', value: 150, fill: '#e55c02' },
    ],
    '大客户部': [
      { name: '新增临时', value: 200, fill: '#ffc658' },
      { name: '商机物料', value: 180, fill: '#ffab00' },
      { name: '询价物料', value: 150, fill: '#ff9209' },
      { name: '报价物料', value: 120, fill: '#ff7d00' },
      { name: '转正物料', value: 100, fill: '#f56c02' },
      { name: '成交物料', value: 90, fill: '#e55c02' },
    ],
    '业务开发部': [
      { name: '新增临时', value: 180, fill: '#ffc658' },
      { name: '商机物料', value: 130, fill: '#ffab00' },
      { name: '询价物料', value: 100, fill: '#ff9209' },
      { name: '报价物料', value: 80, fill: '#ff7d00' },
      { name: '转正物料', value: 50, fill: '#f56c02' },
      { name: '成交物料', value: 40, fill: '#e55c02' },
    ],
    '数字营销部': [
      { name: '新增临时', value: 120, fill: '#ffc658' },
      { name: '商机物料', value: 90, fill: '#ffab00' },
      { name: '询价物料', value: 70, fill: '#ff9209' },
      { name: '报价物料', value: 50, fill: '#ff7d00' },
      { name: '转正物料', value: 30, fill: '#f56c02' },
      { name: '成交物料', value: 20, fill: '#e55c02' },
    ]
  },
  '二月': {
     '全部': [
      { name: '新增临时', value: 550, fill: '#ffc658' },
      { name: '商机物料', value: 420, fill: '#ffab00' },
      { name: '询价物料', value: 350, fill: '#ff9209' },
      { name: '报价物料', value: 280, fill: '#ff7d00' },
      { name: '转正物料', value: 200, fill: '#f56c02' },
      { name: '成交物料', value: 180, fill: '#e55c02' },
    ],
    '大客户部': [
       { name: '新增临时', value: 220, fill: '#ffc658' },
       { name: '商机物料', value: 190, fill: '#ffab00' },
       { name: '询价物料', value: 160, fill: '#ff9209' },
       { name: '报价物料', value: 130, fill: '#ff7d00' },
       { name: '转正物料', value: 110, fill: '#f56c02' },
       { name: '成交物料', value: 100, fill: '#e55c02' },
    ],
    '业务开发部': [
       { name: '新增临时', value: 200, fill: '#ffc658' },
       { name: '商机物料', value: 140, fill: '#ffab00' },
       { name: '询价物料', value: 110, fill: '#ff9209' },
       { name: '报价物料', value: 90, fill: '#ff7d00' },
       { name: '转正物料', value: 60, fill: '#f56c02' },
       { name: '成交物料', value: 50, fill: '#e55c02' },
    ],
    '数字营销部': [
       { name: '新增临时', value: 130, fill: '#ffc658' },
       { name: '商机物料', value: 90, fill: '#ffab00' },
       { name: '询价物料', value: 80, fill: '#ff9209' },
       { name: '报价物料', value: 60, fill: '#ff7d00' },
       { name: '转正物料', value: 30, fill: '#f56c02' },
       { name: '成交物料', value: 30, fill: '#e55c02' },
    ]
  },
    '三月': {
     '全部': [
      { name: '新增临时', value: 600, fill: '#ffc658' },
      { name: '商机物料', value: 510, fill: '#ffab00' },
      { name: '询价物料', value: 420, fill: '#ff9209' },
      { name: '报价物料', value: 350, fill: '#ff7d00' },
      { name: '转正物料', value: 280, fill: '#f56c02' },
      { name: '成交物料', value: 220, fill: '#e55c02' },
    ],
    '大客户部': [
       { name: '新增临时', value: 250, fill: '#ffc658' },
       { name: '商机物料', value: 220, fill: '#ffab00' },
       { name: '询价物料', value: 190, fill: '#ff9209' },
       { name: '报价物料', value: 160, fill: '#ff7d00' },
       { name: '转正物料', value: 140, fill: '#f56c02' },
       { name: '成交物料', value: 110, fill: '#e55c02' },
    ],
    '业务开发部': [
       { name: '新增临时', value: 220, fill: '#ffc658' },
       { name: '商机物料', value: 180, fill: '#ffab00' },
       { name: '询价物料', value: 130, fill: '#ff9209' },
       { name: '报价物料', value: 110, fill: '#ff7d00' },
       { name: '转正物料', value: 80, fill: '#f56c02' },
       { name: '成交物料', value: 70, fill: '#e55c02' },
    ],
    '数字营销部': [
       { name: '新增临时', value: 130, fill: '#ffc658' },
       { name: '商机物料', value: 110, fill: '#ffab00' },
       { name: '询价物料', value: 100, fill: '#ff9209' },
       { name: '报价物料', value: 80, fill: '#ff7d00' },
       { name: '转正物料', value: 60, fill: '#f56c02' },
       { name: '成交物料', value: 40, fill: '#e55c02' },
    ]
  }
};


export const financialReportData: FinancialReportData[] = [
  {
    month: '一月',
    keyAccountSales: 2400000, businessDevSales: 1440000, digitalMarketingSales: 960000,
    keyAccountTarget: 2500000, businessDevTarget: 1500000, digitalMarketingTarget: 1000000,
    keyAccountGrossProfitRate: 28, keyAccountLastYearGrossProfitRate: 27.5,
    businessDevGrossProfitRate: 25, businessDevLastYearGrossProfitRate: 26,
    // FIX: Corrected duplicate property `digitalMarketingGrossProfitRate` to `digitalMarketingLastYearGrossProfitRate`.
    digitalMarketingGrossProfitRate: 30, digitalMarketingLastYearGrossProfitRate: 29,
    salesAmount: 4800000, lastYearSamePeriod: 4500000, yoyGrowth: 0, grossProfit: 1200000, targetCompletionRate: 96, intraYearFluctuation: 0,
  },
  {
    month: '二月',
    keyAccountSales: 2750000, businessDevSales: 1650000, digitalMarketingSales: 1100000,
    keyAccountTarget: 2600000, businessDevTarget: 1560000, digitalMarketingTarget: 1040000,
    keyAccountGrossProfitRate: 28.5, keyAccountLastYearGrossProfitRate: 28,
    businessDevGrossProfitRate: 25.5, businessDevLastYearGrossProfitRate: 26,
    digitalMarketingGrossProfitRate: 30.2, digitalMarketingLastYearGrossProfitRate: 29.5,
    salesAmount: 5500000, lastYearSamePeriod: 4800000, yoyGrowth: 0, grossProfit: 1400000, targetCompletionRate: 105.8, intraYearFluctuation: 0,
  },
  {
    month: '三月',
    keyAccountSales: 3050000, businessDevSales: 1830000, digitalMarketingSales: 1220000,
    keyAccountTarget: 3000000, businessDevTarget: 1800000, digitalMarketingTarget: 1200000,
    keyAccountGrossProfitRate: 28.2, keyAccountLastYearGrossProfitRate: 27.8,
    businessDevGrossProfitRate: 25.4, businessDevLastYearGrossProfitRate: 25.9,
    digitalMarketingGrossProfitRate: 30.5, digitalMarketingLastYearGrossProfitRate: 30,
    salesAmount: 6100000, lastYearSamePeriod: 5500000, yoyGrowth: 0, grossProfit: 1550000, targetCompletionRate: 101.7, intraYearFluctuation: 0,
  },
  {
    month: '四月',
    keyAccountSales: 2850000, businessDevSales: 1710000, digitalMarketingSales: 1140000,
    keyAccountTarget: 2900000, businessDevTarget: 1740000, digitalMarketingTarget: 1160000,
    keyAccountGrossProfitRate: 27.9, keyAccountLastYearGrossProfitRate: 28.1,
    businessDevGrossProfitRate: 25.4, businessDevLastYearGrossProfitRate: 25.5,
    digitalMarketingGrossProfitRate: 30.1, digitalMarketingLastYearGrossProfitRate: 30.3,
    salesAmount: 5700000, lastYearSamePeriod: 5600000, yoyGrowth: 0, grossProfit: 1450000, targetCompletionRate: 98.3, intraYearFluctuation: 0,
  },
  {
    month: '五月',
    keyAccountSales: 3250000, businessDevSales: 1950000, digitalMarketingSales: 1300000,
    keyAccountTarget: 3100000, businessDevTarget: 1860000, digitalMarketingTarget: 1240000,
    keyAccountGrossProfitRate: 28.6, keyAccountLastYearGrossProfitRate: 28.3,
    businessDevGrossProfitRate: 25.6, businessDevLastYearGrossProfitRate: 25.4,
    digitalMarketingGrossProfitRate: 30.8, digitalMarketingLastYearGrossProfitRate: 30.2,
    salesAmount: 6500000, lastYearSamePeriod: 6000000, yoyGrowth: 0, grossProfit: 1650000, targetCompletionRate: 104.8, intraYearFluctuation: 0,
  },
  {
    month: '六月',
    keyAccountSales: 3500000, businessDevSales: 2100000, digitalMarketingSales: 1400000,
    keyAccountTarget: 3400000, businessDevTarget: 2040000, digitalMarketingTarget: 1360000,
    keyAccountGrossProfitRate: 29, keyAccountLastYearGrossProfitRate: 28.5,
    businessDevGrossProfitRate: 26, businessDevLastYearGrossProfitRate: 25.8,
    digitalMarketingGrossProfitRate: 31, digitalMarketingLastYearGrossProfitRate: 30.5,
    salesAmount: 7000000, lastYearSamePeriod: 6500000, yoyGrowth: 0, grossProfit: 1800000, targetCompletionRate: 102.9, intraYearFluctuation: 0,
  },
  {
    month: '七月',
    keyAccountSales: 3600000, businessDevSales: 2160000, digitalMarketingSales: 1440000,
    keyAccountTarget: 3700000, businessDevTarget: 2220000, digitalMarketingTarget: 1480000,
    keyAccountGrossProfitRate: 29.2, keyAccountLastYearGrossProfitRate: 28.8,
    businessDevGrossProfitRate: 26.1, businessDevLastYearGrossProfitRate: 26,
    digitalMarketingGrossProfitRate: 31.3, digitalMarketingLastYearGrossProfitRate: 30.8,
    salesAmount: 7200000, lastYearSamePeriod: 6800000, yoyGrowth: 0, grossProfit: 1900000, targetCompletionRate: 97.3, intraYearFluctuation: 0,
  },
  {
    month: '八月',
    keyAccountSales: 3400000, businessDevSales: 2040000, digitalMarketingSales: 1360000,
    keyAccountTarget: 3500000, businessDevTarget: 2100000, digitalMarketingTarget: 1400000,
    keyAccountGrossProfitRate: 28.8, keyAccountLastYearGrossProfitRate: 29,
    businessDevGrossProfitRate: 25.8, businessDevLastYearGrossProfitRate: 26.2,
    digitalMarketingGrossProfitRate: 30.9, digitalMarketingLastYearGrossProfitRate: 31,
    salesAmount: 6800000, lastYearSamePeriod: 7000000, yoyGrowth: 0, grossProfit: 1750000, targetCompletionRate: 97.1, intraYearFluctuation: 0,
  },
  {
    month: '九月',
    keyAccountSales: 3800000, businessDevSales: 2280000, digitalMarketingSales: 1520000,
    keyAccountTarget: 3700000, businessDevTarget: 2220000, digitalMarketingTarget: 1480000,
    keyAccountGrossProfitRate: 29.5, keyAccountLastYearGrossProfitRate: 29.1,
    businessDevGrossProfitRate: 26.5, businessDevLastYearGrossProfitRate: 26.3,
    digitalMarketingGrossProfitRate: 31.5, digitalMarketingLastYearGrossProfitRate: 31.1,
    salesAmount: 7600000, lastYearSamePeriod: 7200000, yoyGrowth: 0, grossProfit: 2000000, targetCompletionRate: 102.7, intraYearFluctuation: 0,
  },
  {
    month: '十月',
    keyAccountSales: 4000000, businessDevSales: 2400000, digitalMarketingSales: 1600000,
    keyAccountTarget: 3900000, businessDevTarget: 2340000, digitalMarketingTarget: 1560000,
    keyAccountGrossProfitRate: 30, keyAccountLastYearGrossProfitRate: 29.5,
    businessDevGrossProfitRate: 27, businessDevLastYearGrossProfitRate: 26.8,
    digitalMarketingGrossProfitRate: 32, digitalMarketingLastYearGrossProfitRate: 31.5,
    salesAmount: 8000000, lastYearSamePeriod: 7500000, yoyGrowth: 0, grossProfit: 2200000, targetCompletionRate: 102.6, intraYearFluctuation: 0,
  },
  {
    month: '十一月',
    keyAccountSales: 4250000, businessDevSales: 2550000, digitalMarketingSales: 1700000,
    keyAccountTarget: 4100000, businessDevTarget: 2460000, digitalMarketingTarget: 1640000,
    keyAccountGrossProfitRate: 30.1, keyAccountLastYearGrossProfitRate: 29.8,
    businessDevGrossProfitRate: 27.2, businessDevLastYearGrossProfitRate: 27,
    digitalMarketingGrossProfitRate: 32.3, digitalMarketingLastYearGrossProfitRate: 31.8,
    salesAmount: 8500000, lastYearSamePeriod: 8000000, yoyGrowth: 0, grossProfit: 2400000, targetCompletionRate: 103.7, intraYearFluctuation: 0,
  },
  {
    month: '十二月',
    keyAccountSales: 4500000, businessDevSales: 2700000, digitalMarketingSales: 1800000,
    keyAccountTarget: 4400000, businessDevTarget: 2640000, digitalMarketingTarget: 1760000,
    keyAccountGrossProfitRate: 30.5, keyAccountLastYearGrossProfitRate: 30,
    businessDevGrossProfitRate: 27.5, businessDevLastYearGrossProfitRate: 27.3,
    digitalMarketingGrossProfitRate: 32.5, digitalMarketingLastYearGrossProfitRate: 32,
    salesAmount: 9000000, lastYearSamePeriod: 8800000, yoyGrowth: 0, grossProfit: 2600000, targetCompletionRate: 102.3, intraYearFluctuation: 0,
  },
];


export const timelinessHierarchyData: HierarchyNode = {
  id: 'root',
  name: '全部',
  children: [
    {
      id: '1',
      name: '全部时效', // Level 1
      children: [
        {
          id: '1.1',
          name: '商机', // Level 2
          children: [
            { id: '1.1.1', name: '商机-待售前技术处理' }, // Level 3
            { id: '1.1.2', name: '商机-待销售处理' },
          ],
        },
        {
          id: '1.2',
          name: '销售询价', // Level 2
          children: [
            { id: '1.2.1', name: '询价-待技术处理' }, // Level 3
            { id: '1.2.2', name: '询价-待采购处理' },
            { id: '1.2.3', name: '询价-待销售处理' },
          ],
        },
        {
          id: '1.3',
          name: '销售报价', // Level 2
          children: [
            { id: '1.3.1', name: '报价-待销售报价' }, // Level 3
            { id: '1.3.2', name: '报价-待审核' },
            { id: '1.3.3', name: '报价-待销售处理' },
          ],
        },
      ],
    },
  ],
};

export const timelinessRoles = ['全部', '业务开发部', '产品部', '采购部', '订单管理部', '技术部', '数字营销部', '总经办', '大客户销售部', '研发部'];

export const timelinessScatterPlotData: TimelinessScatterData[] = [
    // --- 商机 (1.1) ---
    // 节点: 商机-待售前技术处理 (1.1.1)
    { name: '商机-待售前技术处理', level2Id: '1.1', level3Id: '1.1.1', avgDuration: 0.10, nodeCount: 132, employeeCount: 10, department: '业务开发部' },
    { name: '商机-待售前技术处理', level2Id: '1.1', level3Id: '1.1.1', avgDuration: 1.19, nodeCount: 40, employeeCount: 5, department: '产品部' },
    { name: '商机-待售前技术处理', level2Id: '1.1', level3Id: '1.1.1', avgDuration: 0, nodeCount: 77, employeeCount: 4, department: '订单管理部' },
    // 节点: 商机-待销售处理 (1.1.2)
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 6.17, nodeCount: 323, employeeCount: 12, department: '业务开发部' },
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 49.68, nodeCount: 21, employeeCount: 6, department: '产品部' },
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 0.62, nodeCount: 176, employeeCount: 8, department: '订单管理部' },
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 5.16, nodeCount: 139, employeeCount: 15, department: '技术部' },
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 0.10, nodeCount: 126, employeeCount: 7, department: '数字营销部' },
    { name: '商机-待销售处理', level2Id: '1.1', level3Id: '1.1.2', avgDuration: 0.04, nodeCount: 66, employeeCount: 5, department: '大客户销售部' },

    // --- 销售询价 (1.2) ---
    // 节点: 询价-待技术处理 (1.2.1)
    { name: '询价-待技术处理', level2Id: '1.2', level3Id: '1.2.1', avgDuration: 6.24, nodeCount: 250, employeeCount: 8, department: '产品部' },
    { name: '询价-待技术处理', level2Id: '1.2', level3Id: '1.2.1', avgDuration: 5.27, nodeCount: 828, employeeCount: 25, department: '技术部' },
    { name: '询价-待技术处理', level2Id: '1.2', level3Id: '1.2.1', avgDuration: 8.29, nodeCount: 24, employeeCount: 4, department: '研发部' },
    // 节点: 询价-待采购处理 (1.2.2)
    { name: '询价-待采购处理', level2Id: '1.2', level3Id: '1.2.2', avgDuration: 5.42, nodeCount: 950, employeeCount: 18, department: '采购部' },
    { name: '询价-待采购处理', level2Id: '1.2', level3Id: '1.2.2', avgDuration: 9.33, nodeCount: 307, employeeCount: 6, department: '订单管理部' },
    // 节点: 询价-待销售处理 (1.2.3)
    { name: '询价-待销售处理', level2Id: '1.2', level3Id: '1.2.3', avgDuration: 20.35, nodeCount: 229, employeeCount: 10, department: '业务开发部' },
    { name: '询价-待销售处理', level2Id: '1.2', level3Id: '1.2.3', avgDuration: 6.96, nodeCount: 2886, employeeCount: 15, department: '订单管理部' },
    { name: '询价-待销售处理', level2Id: '1.2', level3Id: '1.2.3', avgDuration: 9.04, nodeCount: 365, employeeCount: 7, department: '数字营销部' },
    { name: '询价-待销售处理', level2Id: '1.2', level3Id: '1.2.3', avgDuration: 4.73, nodeCount: 118, employeeCount: 5, department: '大客户销售部' },
    
    // --- 销售报价 (1.3) ---
    // 节点: 报价-待销售报价 (1.3.1)
    { name: '报价-待销售报价', level2Id: '1.3', level3Id: '1.3.1', avgDuration: 66.66, nodeCount: 17, employeeCount: 9, department: '业务开发部' },
    { name: '报价-待销售报价', level2Id: '1.3', level3Id: '1.3.1', avgDuration: 35.84, nodeCount: 936, employeeCount: 12, department: '订单管理部' },
    { name: '报价-待销售报价', level2Id: '1.3', level3Id: '1.3.1', avgDuration: 8.86, nodeCount: 115, employeeCount: 6, department: '数字营销部' },
    { name: '报价-待销售报价', level2Id: '1.3', level3Id: '1.3.1', avgDuration: 2220.1/74, nodeCount: 74, employeeCount: 4, department: '大客户销售部' },
    // 节点: 报价-待审核 (1.3.2)
    { name: '报价-待审核', level2Id: '1.3', level3Id: '1.3.2', avgDuration: 0.02, nodeCount: 1, employeeCount: 3, department: '订单管理部' },
    { name: '报价-待审核', level2Id: '1.3', level3Id: '1.3.2', avgDuration: 5.12, nodeCount: 27, employeeCount: 2, department: '总经办' },
    { name: '报价-待审核', level2Id: '1.3', level3Id: '1.3.2', avgDuration: 2.27, nodeCount: 52, employeeCount: 4, department: '大客户销售部' },
    // 节点: 报价-待销售处理 (1.3.3)
    { name: '报价-待销售处理', level2Id: '1.3', level3Id: '1.3.3', avgDuration: 0.22, nodeCount: 1, employeeCount: 8, department: '业务开发部' },
    { name: '报价-待销售处理', level2Id: '1.3', level3Id: '1.3.3', avgDuration: 3.78, nodeCount: 499, employeeCount: 10, department: '订单管理部' },
    { name: '报价-待销售处理', level2Id: '1.3', level3Id: '1.3.3', avgDuration: 1.30, nodeCount: 78, employeeCount: 5, department: '数字营销部' },
    { name: '报价-待销售处理', level2Id: '1.3', level3Id: '1.3.3', avgDuration: 0.08, nodeCount: 10, employeeCount: 3, department: '大客户销售部' },
];

const rawMonthlyData: MonthlyTimelinessData[] = [];
timelinessScatterPlotData.forEach(scatterPoint => {
    Array.from({ length: 12 }, (_, i) => {
        const month = monthlyPerformanceData[i].month;
        rawMonthlyData.push({
            month,
            department: scatterPoint.department,
            level3Id: scatterPoint.level3Id!,
            avgDuration: scatterPoint.avgDuration * (1 + Math.sin(i * 0.5 + scatterPoint.nodeCount % 5) * 0.2), // Sin wave for seasonality
            nodeCount: Math.max(0, Math.round(scatterPoint.nodeCount * (1 - Math.cos(i * 0.5 + scatterPoint.avgDuration % 5) * 0.15))), // Cos wave for seasonality
        });
    });
});

export const monthlyTimelinessData: MonthlyTimelinessData[] = rawMonthlyData;
