
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SalesAnalysis from './components/SalesAnalysis';
import GrossProfitAnalysis from './components/GrossProfitAnalysis';
import EvSalesAnalysis from './components/EvSalesAnalysis';
import BrandDomesticAnalysis from './components/BrandDomesticAnalysis';
import DomesticExportAnalysis from './components/DomesticExportAnalysis';
import BrandGrowthAnalysis from './components/BrandGrowthAnalysis';
import CustomerGrowthAnalysis from './components/CustomerGrowthAnalysis';
import NewCustomerAnalysis from './components/NewCustomerAnalysis';
import NewSalesOrderAnalysis from './components/NewSalesOrderAnalysis';
import CategoryAnalysis from './components/CategoryAnalysis';
import ProcurementAnalysis from './components/ProcurementAnalysis';
import ProcurementGrowthAnalysis from './components/ProcurementGrowthAnalysis';
import PaymentAnalysis from './components/PaymentAnalysis';
import AccountsReceivableAnalysis from './components/AccountsReceivableAnalysis';
import InventoryAnalysis from './components/InventoryAnalysis';
import InventoryTurnoverAnalysis from './components/InventoryTurnoverAnalysis';
import ExpenseAnalysis from './components/ExpenseAnalysis';

import PerformanceFinancialDashboard from './components/PerformanceFinancialDashboard';
import PerformanceMarketDashboard from './components/PerformanceMarketDashboard';
import PerformanceOperationsDashboard from './components/PerformanceOperationsDashboard';
import PerformanceResourcesDashboard from './components/PerformanceResourcesDashboard';

// 新增采购看板子模块
import ProcurementQualityDashboard from './components/ProcurementQualityDashboard';
import ProcurementEfficiencyDashboard from './components/ProcurementEfficiencyDashboard';
import ProcurementCostDashboard from './components/ProcurementCostDashboard';
import ProductDashboard from './components/ProductDashboard';
import OpportunityManagementModification from './components/OpportunityManagementModification';
import OperationsTimelinessDashboard from './components/OperationsTimelinessDashboard';
import SalesDashboard from './components/SalesDashboard';

import PerformanceAssessmentSystem from './components/PerformanceAssessmentSystem';
import {
  financialReportData,
} from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('performance_financial');

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
          <div className="container mx-auto">
            
            {currentView === 'performance_financial' && (
                <PerformanceFinancialDashboard />
            )}

            {currentView === 'performance_market' && (
                <PerformanceMarketDashboard />
            )}

            {currentView === 'performance_operations' && (
                <PerformanceOperationsDashboard />
            )}

            {currentView === 'performance_resources' && (
                <PerformanceResourcesDashboard />
            )}
            
            {currentView === 'performance_management' && (
                <PerformanceAssessmentSystem />
            )}

            {currentView === 'financial_sales' && (
                <>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">销售业务看板</h2>
                    <SalesAnalysis rawData={financialReportData} />
                    <GrossProfitAnalysis rawData={financialReportData} />
                    <NewSalesOrderAnalysis />
                    <EvSalesAnalysis rawData={financialReportData} />
                    <BrandDomesticAnalysis rawData={financialReportData} />
                    <DomesticExportAnalysis rawData={financialReportData} />
                    <CategoryAnalysis />
                    <BrandGrowthAnalysis />
                    <CustomerGrowthAnalysis />
                    <NewCustomerAnalysis />
                </>
            )}

            {currentView === 'product_overview' && <ProductDashboard />}
            {currentView === 'opportunity_management_modification' && <OpportunityManagementModification />}
            {currentView === 'sales_overview' && <SalesDashboard />}

            {currentView === 'financial_procurement' && (
                <>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">采购业务看板 (基础)</h2>
                    <ProcurementAnalysis />
                    <PaymentAnalysis />
                    <ProcurementGrowthAnalysis />
                </>
            )}

            {/* 新增高级采购看板模块 */}
            {currentView === 'procurement_quality' && <ProcurementQualityDashboard />}
            {currentView === 'procurement_efficiency' && <ProcurementEfficiencyDashboard />}
            {currentView === 'procurement_cost' && <ProcurementCostDashboard />}
            
            {currentView === 'financial_operations' && (
                <>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">运营业务看板</h2>
                    <AccountsReceivableAnalysis />
                    <InventoryAnalysis />
                    <InventoryTurnoverAnalysis />
                    <ExpenseAnalysis />
                </>
            )}

            {currentView === 'operations_timeliness' && <OperationsTimelinessDashboard />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
