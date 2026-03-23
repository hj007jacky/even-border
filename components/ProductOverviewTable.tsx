import React, { useMemo, useState } from 'react';

interface ProductOverviewData {
  id: number;
  date: string;
  inquiryOrQuoteNo: string;
  customerName: string;
  salesPerson: string;
  replaceOrDesign: string;
  customerPartNo: string;
  yiwenOrTempPartNo: string;
  materialName: string;
  brandOrPlatform: string;
  otherSpecialRequirements: string;
  productImage: string;
  replacementDifferences: string;
  level3Category: string;
  projectInfo: string;
  annualUsage: number;
  customerTargetPrice: string;
  estimatedPotential: number;
  moq: string;
  evanQuote: string;
  totalProjectAmount: number;
  priority: string;
  actionOwner: string;
  sampleSubmissionStatus: string;
  sampleConfirmation: string;
  isDeal: string;
  trackingStatus: string;
  projectStatus: string;
  holdOnReason: string;
  abandonReason: string;
  dealAmountFirst: number;
  ytdAmount: number;
  dealPotentialRatio: string;
  submissionNote: string;
}

const MOCK_DATA: ProductOverviewData[] = [
  {
    id: 77,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州) 有限公司',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: '08070311',
    yiwenOrTempPartNo: '120253139',
    materialName: 'OJOP 702 L/C Stainl Al...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '',
    level3Category: '拉动式门锁',
    projectInfo: '',
    annualUsage: 1198,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
    isDeal: '否',
    trackingStatus: '',
    projectStatus: '',
    holdOnReason: '',
    abandonReason: '',
    dealAmountFirst: 0,
    ytdAmount: 0,
    dealPotentialRatio: '',
    submissionNote: ''
  },
  {
    id: 78,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州) 有限公司',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: '',
    yiwenOrTempPartNo: '120253141',
    materialName: 'Hook,Catch plate Large...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '',
    level3Category: '工业用机械式门锁...',
    projectInfo: '',
    annualUsage: 264,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
    isDeal: '是',
    trackingStatus: '',
    projectStatus: '',
    holdOnReason: '',
    abandonReason: '',
    dealAmountFirst: 0,
    ytdAmount: 0,
    dealPotentialRatio: '',
    submissionNote: ''
  },
  {
    id: 82,
    date: '2025/02/21',
    inquiryOrQuoteNo: 'IQ181403',
    customerName: '卡尔迈耶(中国) 有限公司',
    salesPerson: '顾敏',
    replaceOrDesign: '替换',
    customerPartNo: '',
    yiwenOrTempPartNo: 'EV191-27005440',
    materialName: '可调阻尼铰链，扭矩是...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '',
    level3Category: '扭矩铰链',
    projectInfo: '精纺',
    annualUsage: 280,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
    isDeal: '否',
    trackingStatus: '',
    projectStatus: '',
    holdOnReason: 'Pending customer review',
    abandonReason: '',
    dealAmountFirst: 0,
    ytdAmount: 0,
    dealPotentialRatio: '',
    submissionNote: ''
  },
  {
    id: 84,
    date: '2025/02/24',
    inquiryOrQuoteNo: 'XSXJ2025...',
    customerName: '依工电子设备 (苏州) ...',
    salesPerson: '徐骏',
    replaceOrDesign: '替换',
    customerPartNo: '7-C01576',
    yiwenOrTempPartNo: '3306-11',
    materialName: 'P2-51 southco 替换',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '',
    level3Category: '嵌入式拉手',
    projectInfo: '半导体设备',
    annualUsage: 1000,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
    isDeal: '是',
    trackingStatus: '',
    projectStatus: '',
    holdOnReason: '',
    abandonReason: '',
    dealAmountFirst: 0,
    ytdAmount: 0,
    dealPotentialRatio: '',
    submissionNote: ''
  }
];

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

const parseSlashDateToMs = (value: string): number | null => {
  if (!value) return null;
  const parts = value.split('/');
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  const date = new Date(y, m - 1, d);
  const time = date.getTime();
  return Number.isFinite(time) ? time : null;
};

const parseDashDateToMs = (value: string): number | null => {
  if (!value) return null;
  const parts = value.split('-');
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  const date = new Date(y, m - 1, d);
  const time = date.getTime();
  return Number.isFinite(time) ? time : null;
};

const ProductOverviewTable: React.FC = () => {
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

  const filteredRows = useMemo(() => {
    const fromMs = from ? (parseDashDateToMs(from) ?? Number.NEGATIVE_INFINITY) : Number.NEGATIVE_INFINITY;
    const toMs = to ? (parseDashDateToMs(to) ?? Number.POSITIVE_INFINITY) : Number.POSITIVE_INFINITY;

    return MOCK_DATA.filter((row) => {
      const rowMs = parseSlashDateToMs(row.date);
      if (rowMs == null) return false;
      return rowMs >= fromMs && rowMs <= toMs;
    });
  }, [from, to]);

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white">大于50k物料清单</h3>
        <div className="flex gap-3 items-center flex-wrap justify-end">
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
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">
              Filter
            </button>
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">
              Sort
            </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">序号</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">日期</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">询价单号OR报价单号</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">客户名称</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">销售人员</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">替换/设计</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">客户零件号</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">义文零件号OR临时零件号</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">物料名称</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">品牌/平台</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">其他特殊要求</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">产品图片</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">替换品差异点产</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">三级分类</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">项目信息*</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">年用量*</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">客户采购价/目标价</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">预计项目潜力值</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">MOQ*</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">Evan 报价</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">合计项目金额</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">优先级</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">行动负责人</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">样品提交情况</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">样品确认</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">是否成交</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">跟踪状态</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">项目状态</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">holdon原因</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">放弃原因</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">成交金额（首次）</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">YTD金额</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">成交额/潜力值占比</th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">提交备注</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <td className="px-3 py-2 whitespace-nowrap">{row.id}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.date}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.inquiryOrQuoteNo}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.customerName}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.salesPerson}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.replaceOrDesign}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.customerPartNo}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.yiwenOrTempPartNo}</td>
                <td className="px-3 py-2 whitespace-nowrap max-w-xs truncate" title={row.materialName}>{row.materialName}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.brandOrPlatform}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.otherSpecialRequirements}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.productImage}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.replacementDifferences}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.level3Category}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.projectInfo}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.annualUsage}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.customerTargetPrice}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.estimatedPotential}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.moq}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.evanQuote}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.totalProjectAmount}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.priority}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.actionOwner}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.sampleSubmissionStatus}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.sampleConfirmation}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.isDeal}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.trackingStatus}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.projectStatus}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.holdOnReason}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.abandonReason}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.dealAmountFirst}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.ytdAmount}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.dealPotentialRatio}</td>
                <td className="px-3 py-2 whitespace-nowrap">{row.submissionNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductOverviewTable;
