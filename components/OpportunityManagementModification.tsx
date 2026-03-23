import React, { useState } from 'react';

// 简单的 SVG 图标组件
const IconX = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const IconSearch = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const IconPlus = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const IconSave = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
    <polyline points="17 21 17 13 7 13 7 21"></polyline>
    <polyline points="7 3 7 8 15 8"></polyline>
  </svg>
);

const IconSend = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="22" y1="2" x2="11" y2="13"></line>
    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
  </svg>
);

const IconEdit2 = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
  </svg>
);

const IconTrash2 = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);

const IconPaperclip = ({ size = 14, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
  </svg>
);

const OpportunityManagementModification: React.FC = () => {
  // 模拟状态
  const [activeTab, setActiveTab] = useState('修改商机-SJ202601230001');
  const [formData, setFormData] = useState({
    date: '2026-01-23',
    name: '示例商机',
    customer: '示例客户有限公司',
    contact: '13800138000',
    salesman: '周建',
    code: 'SJ202601230001',
    stage: '初步沟通',
    level: 'A级',
    expectedDate: '2026-02-28',
    currency: 'CNY',
    description: '这是一个测试商机说明...'
  });

  const [tableData, setTableData] = useState<any[]>([
    {
      id: 1,
      attachment: '',
      rowStatus: '新建',
      inquiryStatus: '未询价',
      salesman: '周建',
      techSupport: '李工',
      reviewer: '王经理',
      customerMaterialCode: 'CUST-001',
      customerMaterialDesc: '定制螺丝 M8x30',
      annualUsage: 5000,
      unitUsage: 4,
      showEV: true,
      evCode: 'EV-88291',
      materialName: '不锈钢螺丝',
      refSupplierPartNo: 'SUP-992',
      salesBrand: 'EV',
      successRate: '80%',
      stage: '样品申请中',
      samplePassed: '是',
      sampleFailedReason: '',
      dealClosed: '',
      dealFailedReason: '',
      salesNote: '客户急需',
      preSalesNote: '已确认图纸',
      reviewNote: '通过',
      dimAttr: 'M8x30mm',
      stdAttr: 'DIN 933',
      matAttr: 'SS304',
      perfAttr: 'A2-70',
      surfAttr: 'Passivated',
      specialReq: '无',
      purchasingAgent: '',
      endUser: 'AutoCorp',
      projectName: 'Project Alpha',
      appScenario: 'Engine Mount',
      nboAvl: '',
      industry: 'Automotive',
      reportReq: 'PPAP Level 3'
    },
    {
      id: 2,
      attachment: '',
      rowStatus: '新建',
      inquiryStatus: '询价中',
      salesman: '周建',
      techSupport: '张工',
      reviewer: '王经理',
      customerMaterialCode: 'CUST-002',
      customerMaterialDesc: '专用垫片',
      annualUsage: 10000,
      unitUsage: 8,
      showEV: false,
      evCode: '',
      materialName: '橡胶垫片',
      refSupplierPartNo: 'SUP-771',
      salesBrand: 'Generic',
      successRate: '60%',
      stage: '价格确认中',
      samplePassed: '-',
      sampleFailedReason: '',
      dealClosed: '',
      dealFailedReason: '',
      salesNote: '',
      preSalesNote: '等待供应商回复',
      reviewNote: '',
      dimAttr: 'OD20 ID10 T2',
      stdAttr: 'ISO 4567',
      matAttr: 'NBR',
      perfAttr: '70 Shore A',
      surfAttr: 'None',
      specialReq: 'Oil Resistant',
      purchasingAgent: '',
      endUser: 'AutoCorp',
      projectName: 'Project Alpha',
      appScenario: 'Sealing',
      nboAvl: '',
      industry: 'Automotive',
      reportReq: 'COC'
    }
  ]);

  // 标签页列表
  const tabs = [
    '首页', '修改项目集-XMJ20260108001', '新增商机', '成本列表', 
    '项目列表', '项目-XM20260123001', '项目-XM20251117002', 
    '商机列表', '商机明细列表', '商机跟进记录', '商机详情', 
    '修改商机-SJ202601230001', '商机跟进记录'
  ];

  // 处理行数据变更
  const handleRowChange = (id: number, field: string, value: any) => {
    setTableData(prev => prev.map(row => {
      if (row.id === id) {
        const updatedRow = { ...row, [field]: value };
        // 如果修改的是 showEV，自动更新 nboAvl 为空
        if (field === 'showEV') {
          updatedRow.nboAvl = '';
        }
        return updatedRow;
      }
      return row;
    }));
  };

  // 表格列定义
  const columns: any[] = [
    { title: '序号', width: 60, field: 'id' },
    { title: '附件', width: 60, field: 'attachment', render: () => <IconPaperclip size={14} className="text-blue-500 cursor-pointer mx-auto" /> },
    { title: '行状态', width: 80, field: 'rowStatus' },
    { title: '销售询价行状态', width: 120, field: 'inquiryStatus' },
    { title: '业务员', width: 80, field: 'salesman' },
    { title: '售前技术支持', width: 100, field: 'techSupport' },
    { title: '复核人员', width: 80, field: 'reviewer' },
    { title: '客户物料编码', width: 150, field: 'customerMaterialCode', editable: true },
    { title: '客户物料描述', width: 200, field: 'customerMaterialDesc', editable: true },
    { title: '年用量', width: 100, field: 'annualUsage', editable: true },
    { title: '单台用量', width: 100, field: 'unitUsage', editable: true },
    { title: '显示EV', width: 80, field: 'showEV', render: (val: boolean, row: any) => <input type="checkbox" checked={val} onChange={(e) => handleRowChange(row.id, 'showEV', e.target.checked)} /> },
    { title: 'EV代码', width: 120, field: 'evCode' },
    { title: '物料名称', width: 150, field: 'materialName', editable: true },
    { title: '参考供应商料号', width: 150, field: 'refSupplierPartNo', editable: true },
    { title: '销售品牌', width: 120, field: 'salesBrand', editable: true },
    { title: '成交率', width: 100, field: 'successRate', editable: true },
    { title: '进展阶段', width: 160, field: 'stage', type: 'select', options: ['待完善客户信息', '替代方案探讨中', '样品申请中', '价格确认中', '内部质业样品验证中', '客户样品验证中', '等待客户下单', '已成交', '暂停', '放弃'] },
    { title: '样品是否通过', width: 120, field: 'samplePassed', editable: true },
    { title: '样品未通过原因', width: 150, field: 'sampleFailedReason', editable: true },
    { title: '是否成交', width: 100, field: 'dealClosed', editable: true },
    { title: '未成交原因', width: 150, field: 'dealFailedReason', editable: true },
    { title: '销售备注', width: 150, field: 'salesNote', editable: true },
    { title: '售前备注', width: 150, field: 'preSalesNote' },
    { title: '复核备注', width: 150, field: 'reviewNote' },
    { title: '尺寸属性', width: 120, field: 'dimAttr', editable: true },
    { title: '标准属性', width: 120, field: 'stdAttr', editable: true },
    { title: '材质属性', width: 120, field: 'matAttr', editable: true },
    { title: '性能属性', width: 120, field: 'perfAttr', editable: true },
    { title: '表面处理属性', width: 120, field: 'surfAttr', editable: true },
    { title: '产品特殊要求', width: 150, field: 'specialReq', editable: true },
    { title: '代购', width: 100, field: 'purchasingAgent', editable: true },
    { title: '终端用户', width: 150, field: 'endUser', editable: true },
    { title: '项目名称', width: 150, field: 'projectName', editable: true },
    { title: '应用场合', width: 150, field: 'appScenario', editable: true },
    { 
      title: '物料获取方式', 
      width: 120, 
      field: 'nboAvl',
      render: (val: string, row: any) => {
        const options = row.showEV ? ['设计', '替换'] : ['NBO', 'AVL'];
        return (
          <select 
            className="w-full border-none bg-transparent outline-none focus:ring-1 focus:ring-[#42b983] rounded px-1"
            value={val}
            onChange={(e) => handleRowChange(row.id, 'nboAvl', e.target.value)}
          >
            <option value=""></option>
            {options.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );
      }
    },
    { title: '专用行业', width: 120, field: 'industry', editable: true },
    { title: '报告要求', width: 150, field: 'reportReq', editable: true },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-sm text-gray-700 overflow-hidden">
      {/* 顶部标签栏 */}
      <div className="h-9 bg-white border-b border-gray-200 flex items-center px-2 shadow-sm overflow-x-auto whitespace-nowrap scrollbar-hide">
        {tabs.map((tab, idx) => (
          <div 
            key={idx}
            className={`
              flex items-center px-3 py-1 mr-2 text-xs border border-gray-200 rounded-sm cursor-pointer transition-colors
              ${tab === activeTab 
                ? 'bg-[#42b983] text-white border-[#42b983]' 
                : 'bg-white text-gray-600 hover:text-[#42b983]'}
            `}
            onClick={() => setActiveTab(tab)}
          >
            <span className="mr-1">{tab}</span>
            <div className={`w-3 h-3 flex items-center justify-center rounded-full hover:bg-red-500 hover:text-white ml-1 ${tab === activeTab ? 'text-white' : 'text-gray-400'}`}>
                <IconX className="w-2 h-2" />
            </div>
          </div>
        ))}
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 overflow-auto p-4">
        <div className="bg-white rounded-sm shadow-sm p-4 min-h-full">
          
          {/* 表单区域 */}
          <div className="mb-6">
            <div className="flex items-center mb-4 border-b border-gray-100 pb-2">
              <span className="text-base font-medium text-gray-800 border-l-4 border-[#42b983] pl-2">商机信息</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
              {/* Row 1 */}
              <FormItem label="商机日期" required>
                <div className="relative">
                  <input 
                    type="date" 
                    className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] focus:ring-1 focus:ring-[#42b983] outline-none"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </FormItem>

              <FormItem label="商机名称" required>
                <input 
                  type="text" 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </FormItem>

              <FormItem label="客户名称" required>
                 <div className="relative">
                  <input 
                    type="text" 
                    className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none"
                    value={formData.customer}
                    onChange={(e) => setFormData({...formData, customer: e.target.value})}
                  />
                  <IconSearch size={14} className="absolute right-2 top-2 text-gray-400" />
                </div>
              </FormItem>

              <FormItem label="联系方式">
                <input 
                  type="text" 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none"
                  value={formData.contact}
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                />
              </FormItem>

              {/* Row 2 */}
              <FormItem label="业务员">
                <div className="h-8 flex items-center px-2 text-gray-900">{formData.salesman}</div>
              </FormItem>

              <FormItem label="商机编号">
                <div className="h-8 flex items-center px-2 text-gray-900">{formData.code}</div>
              </FormItem>

              <FormItem label="商机进展阶段">
                <select 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none bg-white"
                  value={formData.stage}
                  onChange={(e) => setFormData({...formData, stage: e.target.value})}
                >
                  <option>初步沟通</option>
                  <option>需求分析</option>
                  <option>方案报价</option>
                  <option>谈判签约</option>
                </select>
              </FormItem>

              <FormItem label="商机等级">
                <select 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none bg-white"
                  value={formData.level}
                  onChange={(e) => setFormData({...formData, level: e.target.value})}
                >
                  <option>A级</option>
                  <option>B级</option>
                  <option>C级</option>
                </select>
              </FormItem>

              {/* Row 3 */}
              <FormItem label="预计成交日期">
                <input 
                  type="date" 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none"
                  value={formData.expectedDate}
                  onChange={(e) => setFormData({...formData, expectedDate: e.target.value})}
                />
              </FormItem>

              <FormItem label="货币">
                <select 
                  className="w-full h-8 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none bg-white"
                  value={formData.currency}
                  onChange={(e) => setFormData({...formData, currency: e.target.value})}
                >
                  <option>CNY</option>
                  <option>USD</option>
                  <option>EUR</option>
                </select>
              </FormItem>

              <FormItem label="商机说明" className="col-span-1 md:col-span-2">
                <textarea 
                  className="w-full h-8 py-1 px-2 border border-gray-300 rounded focus:border-[#42b983] outline-none resize-none"
                  rows={1}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </FormItem>
            </div>
          </div>

          {/* 按钮区域 */}
          <div className="flex flex-wrap items-center gap-2 mb-4 p-2 bg-gray-50 rounded border border-gray-100">
            <ActionButton icon={<IconSave size={14} />} type="primary">保存</ActionButton>
            <ActionButton icon={<IconSend size={14} />} type="success">提交</ActionButton>
            <ActionButton disabled>转售前</ActionButton>
            <ActionButton disabled>转销售</ActionButton>
            <ActionButton disabled>发起销售询价单</ActionButton>
            <ActionButton disabled>取消</ActionButton>
            <ActionButton type="primary">全部转售前</ActionButton>
            <ActionButton type="primary">全部转询价</ActionButton>
          </div>

          {/* 表格区域 */}
          <div className="border border-gray-200 rounded overflow-hidden">
            <div className="overflow-x-auto" style={{ maxHeight: '500px' }}>
              <table className="min-w-max w-full border-collapse">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="border-b border-r border-gray-200 p-2 w-12 text-center text-gray-600 font-medium">
                      <IconPlus size={14} className="mx-auto cursor-pointer hover:text-[#42b983]" />
                    </th>
                    {columns.map((col, idx) => (
                      <th key={idx} className="border-b border-r border-gray-200 p-2 text-left text-xs text-gray-600 font-medium whitespace-nowrap bg-gray-50">
                        <div className="flex items-center">
                          {col.editable && <IconEdit2 size={10} className="mr-1 text-blue-500" />}
                          {col.title}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {tableData.map((row, rowIdx) => (
                    <tr key={row.id} className="hover:bg-blue-50 transition-colors">
                      <td className="border-b border-r border-gray-200 p-2 text-center">
                        <div className="flex justify-center gap-1">
                          <IconTrash2 size={14} className="text-red-400 cursor-pointer hover:text-red-600" />
                        </div>
                      </td>
                      {columns.map((col, colIdx) => (
                        <td key={colIdx} className="border-b border-r border-gray-200 p-2 text-xs text-gray-700 whitespace-nowrap">
                          {col.render 
                            ? col.render(row[col.field], row) 
                            : (
                                col.type === 'select' ? (
                                  <select 
                                    className="w-full border-none bg-transparent outline-none focus:ring-1 focus:ring-[#42b983] rounded px-1"
                                    value={row[col.field]}
                                    onChange={(e) => handleRowChange(row.id, col.field, e.target.value)}
                                  >
                                    {col.options.map((opt: string, i: number) => (
                                      <option key={i} value={opt}>{opt}</option>
                                    ))}
                                  </select>
                                ) : (
                                  col.editable ? (
                                    <input 
                                      type="text" 
                                      className="w-full border-none bg-transparent outline-none focus:ring-1 focus:ring-[#42b983] rounded px-1"
                                      value={row[col.field] || ''}
                                      onChange={(e) => handleRowChange(row.id, col.field, e.target.value)}
                                    />
                                  ) : (
                                    <div className="truncate" style={{ maxWidth: col.width ? `${col.width}px` : 'auto' }}>
                                      {row[col.field]}
                                    </div>
                                  )
                                )
                              )
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                  {/* 空行占位 */}
                  {[...Array(3)].map((_, i) => (
                    <tr key={`empty-${i}`}>
                      <td className="border-b border-r border-gray-200 p-4"></td>
                      {columns.map((_, idx) => (
                        <td key={idx} className="border-b border-r border-gray-200 p-4"></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* 分页条模拟 */}
            <div className="bg-white p-2 border-t border-gray-200 flex justify-end items-center text-xs text-gray-600">
              <span className="mr-4">共 {tableData.length} 条</span>
              <div className="flex items-center gap-1">
                <button className="px-2 py-1 border border-gray-200 rounded hover:border-[#42b983] disabled:opacity-50" disabled>{'<'}</button>
                <button className="px-2 py-1 border border-[#42b983] bg-[#42b983] text-white rounded">1</button>
                <button className="px-2 py-1 border border-gray-200 rounded hover:border-[#42b983] disabled:opacity-50" disabled>{'>'}</button>
              </div>
              <select className="ml-2 border border-gray-200 rounded px-1 py-0.5 outline-none">
                <option>10条/页</option>
                <option>20条/页</option>
                <option>50条/页</option>
              </select>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// 辅助组件：表单项
const FormItem: React.FC<{ label: string; required?: boolean; children: React.ReactNode; className?: string }> = ({ 
  label, required, children, className = "" 
}) => (
  <div className={`flex items-center ${className}`}>
    <label className="w-24 text-right pr-3 text-xs text-gray-600 flex-shrink-0">
      {required && <span className="text-red-500 mr-1">*</span>}
      {label}
    </label>
    <div className="flex-1">
      {children}
    </div>
  </div>
);

// 辅助组件：操作按钮
const ActionButton: React.FC<{ 
  children: React.ReactNode; 
  icon?: React.ReactNode; 
  type?: 'default' | 'primary' | 'success'; 
  disabled?: boolean 
}> = ({ children, icon, type = 'default', disabled }) => {
  const baseClasses = "flex items-center px-3 py-1.5 text-xs rounded border transition-all duration-200";
  const typeClasses = {
    default: "bg-white border-gray-300 text-gray-700 hover:text-[#409eff] hover:border-[#c6e2ff] hover:bg-[#ecf5ff]",
    primary: "bg-[#409eff] border-[#409eff] text-white hover:bg-[#66b1ff] hover:border-[#66b1ff]",
    success: "bg-[#67c23a] border-[#67c23a] text-white hover:bg-[#85ce61] hover:border-[#85ce61]",
  };
  const disabledClasses = "opacity-50 cursor-not-allowed bg-gray-100 border-gray-300 text-gray-400 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-400";

  return (
    <button 
      className={`${baseClasses} ${disabled ? disabledClasses : typeClasses[type]}`}
      disabled={disabled}
    >
      {icon && <span className="mr-1">{icon}</span>}
      {children}
    </button>
  );
};

export default OpportunityManagementModification;
