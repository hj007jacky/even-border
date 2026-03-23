import type React from 'react';

export interface Kpi {
    title: string;
    value: string;
    change: string;
    icon: React.ReactNode;
}

export interface DetailedPerformanceData {
  id: number;
  customerCode: string;
  customerName: string;
  customerLevel: string | null;
  salesperson: string;
  department: string;
  // 当期业绩
  currentOrderAmount: number;
  currentPerformanceTarget: number;
  currentActualCompletion: number;
  currentCompletionRate: string; // can be "N/A"
  currentPerformanceShare: string;
  // 去年同期
  lastYearCompletion: number;
  thisYearComparison: number;
  // 全年业绩
  fullYearPerformanceTarget: number;
  fullYearActualCompletion: number;
  fullYearSalesQuantity: number;
  fullYearCompletionRate: string; // can be "N/A"
  undeliveredAmount: number;
}


export interface SalespersonPerformanceSummary {
  id: number;
  salesperson: string;
  department: string;
  // 当期业绩
  currentOrderAmount: number;
  currentPerformanceTarget: number;
  currentActualCompletion: number;
  currentCompletionRate: string;
  lastYearCompletion: number;
  thisYearComparison: number;
  customersTarget: number;
  customersActual: number;
  // 全年业绩
  fullYearPerformanceTarget: number;
  fullYearActualCompletion: number;
  fullYearCompletionRate: string;
  undeliveredAmount: number;
}


// FIX: Add MonthlyPerformance interface to fix error in PerformanceChart.tsx and PerformanceTable.tsx.
export interface MonthlyPerformance {
  month: string;
  targetRevenue: number;
  actualRevenue: number | null;
  revenueDiff?: number;
  grossProfitDiff?: number;
  completionRate?: number | string;
  lastYearSamePeriod?: number;
  lastYearDiff?: number;
  deductedGrossProfit?: number;
  grossProfitRate?: number;
  targetGrossProfit?: number | null;
  grossProfitTarget?: number;
  grossProfitCompletion?: number | null;
  customerCount?: number;
  materialCount?: number;
  salespersonCount?: number;
  avgSalePrice?: string;
  topContributor?: string;
  reviewStatus?: string | null;
}

export interface CustomerFunnelStage {
  name: string;
  value: number;
  fill: string;
}

export interface MaterialFunnelStage {
  name: string;
  value: number;
  fill: string;
}

export interface SalesFunnel {
  name: string;
  value: number;
  fill: string;
}

// FIX: Add SalesDistribution interface to fix error in SalesDistributionChart.tsx
export interface SalesDistribution {
  name: string;
  value: number;
}

// FIX: Add Performer interface to fix error in TopPerformers.tsx
export interface Performer {
    name: string;
    avatar: string;
    sales: string;
    change: number;
}

export interface FinancialReportData {
  month: string;
  salesAmount: number;
  // Actual Sales by Team
  keyAccountSales: number;
  businessDevSales: number;
  digitalMarketingSales: number;

  // Business Target by Team
  keyAccountTarget: number;
  businessDevTarget: number;
  digitalMarketingTarget: number;

  // Gross Profit Rate by Team
  keyAccountGrossProfitRate: number;
  keyAccountLastYearGrossProfitRate: number;
  businessDevGrossProfitRate: number;
  businessDevLastYearGrossProfitRate: number;
  digitalMarketingGrossProfitRate: number;
  digitalMarketingLastYearGrossProfitRate: number;
  
  lastYearSamePeriod: number;
  yoyGrowth: number;
  grossProfit: number;
  targetCompletionRate: number;
  intraYearFluctuation: number;
}

// FIX: Add TimelinessScatterData interface to fix errors in TimelinessChart.tsx and TimelinessDetailsTable.tsx.
export interface TimelinessScatterData {
  name: string;
  level2Id: string;
  level3Id?: string;
  avgDuration: number;
  nodeCount: number;
  employeeCount: number;
  department: string;
}

export interface HierarchyNode {
  id: string;
  name: string;
  children?: HierarchyNode[];
}

export interface MonthlyTimelinessData {
  month: string;
  level3Id: string;
  avgDuration: number;
  nodeCount: number;
  department: string;
}
