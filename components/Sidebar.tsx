
import React, { useState } from 'react';

interface SidebarProps {
  currentView: string;
  onChangeView: (view: string) => void;
}

const PerformanceIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h12A2.25 2.25 0 0 0 20.25 14.25V3m-16.5 0h16.5M12 6.75h.008v.008H12V6.75Zm-3.75 0h.008v.008H8.25V6.75Zm0 3h.008v.008H8.25v-.008Zm0 3h.008v.008H12v-.008Zm3.75 0h.008v.008H12v-.008Zm0 3h.008v.008H12v-.008Zm3.75-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm-3.75-6h.008v.008H12V6.75Z" />
  </svg>
);

const FinancialIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182.79-.621 1.672-.621 2.462 0L12 9.75M12 6v12" />
    </svg>
);

const ProductIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
    </svg>
);

const ProcurementIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121 -2.3 2.1 -4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
  </svg>
);

const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

interface NavItem {
    id: string;
    name: string;
    icon?: React.ReactNode;
    children?: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [expandedMenus, setExpandedMenus] = useState<string[]>(['performance_root', 'financial_root', 'sales_root', 'procurement_root']);

    const navItems: NavItem[] = [
        {
            id: 'performance_root',
            name: '业绩看板',
            icon: <PerformanceIcon className="w-6 h-6" />,
            children: [
                { id: 'performance_financial', name: '财务指标' },
                { id: 'performance_market', name: '客户与市场' },
                { id: 'performance_operations', name: '运营' },
                { id: 'performance_resources', name: '资源' },
            ]
        },
        {
            id: 'financial_root',
            name: '财务业务看板',
            icon: <FinancialIcon className="w-6 h-6" />,
            children: [
                { id: 'financial_sales', name: '销售业务看板' },
                { id: 'financial_procurement', name: '采购业务看板' },
                { id: 'financial_operations', name: '运营业务看板' },
            ]
        },
        {
            id: 'sales_root',
            name: '销售看板',
            icon: <FinancialIcon className="w-6 h-6" />,
            children: [
                { id: 'sales_overview', name: '销售总览' },
            ]
        },
        {
            id: 'operations_root',
            name: '运营看板',
            icon: <PerformanceIcon className="w-6 h-6" />,
            children: [
                { id: 'operations_timeliness', name: '运营时效看板' },
            ]
        },
        {
            id: 'product_root',
            name: '产品看板',
            icon: <ProductIcon className="w-6 h-6" />,
            children: [
                { id: 'product_overview', name: '产品总览' },
                { id: 'opportunity_management_modification', name: '商机管理修改' },
            ]
        },
        {
          id: 'procurement_root',
          name: '采购看板 ',
          icon: <ProcurementIcon className="w-6 h-6" />,
          children: [
              { id: 'procurement_quality', name: '采购质量' },
              { id: 'procurement_efficiency', name: '采购效率' },
              { id: 'procurement_cost', name: '采购成本' },
          ]
        },
        {
            id: 'kpi_root',
            name: '绩效管理',
            icon: <PerformanceIcon className="w-6 h-6" />,
            children: [
                { id: 'performance_management', name: '绩效管理系统' },
            ]
        },
    ];

    const toggleMenu = (menuId: string) => {
        if (!isSidebarOpen) {
            setSidebarOpen(true);
            setExpandedMenus(prev => [...prev, menuId]);
            return;
        }
        setExpandedMenus(prev => 
            prev.includes(menuId) 
                ? prev.filter(id => id !== menuId) 
                : [...prev, menuId]
        );
    };
  
    return (
        <div className={`bg-white dark:bg-gray-800 text-gray-900 dark:text-white flex flex-col transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} border-r border-gray-200 dark:border-gray-700`}>
            <div className="flex items-center justify-between h-16 border-b border-gray-200 dark:border-gray-700 px-4">
                <h1 className={`text-xl font-bold text-primary-500 whitespace-nowrap overflow-hidden ${!isSidebarOpen && 'hidden'}`}>ERP 系统</h1>
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700">
                  {isSidebarOpen ? 
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg> : 
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                  }
                </button>
            </div>
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isExpanded = expandedMenus.includes(item.id);
                    const isActiveParent = item.children?.some(child => child.id === currentView);
                    
                    return (
                        <div key={item.id} className="mb-2">
                            <button
                                onClick={() => toggleMenu(item.id)}
                                className={`flex items-center w-full p-3 text-base rounded-lg transition-colors justify-between ${
                                    isActiveParent && !isExpanded
                                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                <div className={`flex items-center ${!isSidebarOpen ? 'justify-center w-full' : ''}`}>
                                    {item.icon}
                                    <span className={`ml-4 font-medium ${!isSidebarOpen && 'hidden'}`}>{item.name}</span>
                                </div>
                                {isSidebarOpen && (
                                    <ChevronDownIcon className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'transform rotate-180' : ''}`} />
                                )}
                            </button>
                            
                            {isSidebarOpen && isExpanded && item.children && (
                                <div className="mt-1 ml-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700 space-y-1">
                                    {item.children.map((child) => (
                                        <button
                                            key={child.id}
                                            onClick={() => onChangeView(child.id)}
                                            className={`flex items-center w-full p-2 text-sm rounded-md transition-colors ${
                                                currentView === child.id
                                                ? 'bg-primary-500 text-white shadow-sm'
                                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700'
                                            }`}
                                        >
                                            <span>{child.name}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
        </div>
    );
};

export default Sidebar;
