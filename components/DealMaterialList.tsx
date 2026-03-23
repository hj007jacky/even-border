import React, { useMemo, useState } from 'react';

// Reuse the interface from ProductOverviewTable or define a similar one
interface DealMaterialData {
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
  trackingStatus: string;
  projectStatus: string;
  holdOnReason: string;
  abandonReason: string;
  dealAmountFirst: number;
  ytdAmount: number;
  dealPotentialRatio: string;
  submissionNote: string;
}

const MOCK_DATA: DealMaterialData[] = [
  {
    id: 32,
    date: '2025/01/15',
    inquiryOrQuoteNo: 'IQ130792',
    customerName: '康美包 (苏州) 有限公司',
    salesPerson: '李丽',
    replaceOrDesign: '替换',
    customerPartNo: '890130107',
    yiwenOrTempPartNo: 'FDFDSS-09-XX(P)',
    materialName: 'GN 617-10-AN-NI 替换',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '分度销',
    level3Category: '弹簧销',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 37,
    date: '2025/01/20',
    inquiryOrQuoteNo: 'IQ166662',
    customerName: '上海太阳生物技术有限公司',
    salesPerson: '凌之源',
    replaceOrDesign: '设计',
    customerPartNo: '',
    yiwenOrTempPartNo: '',
    materialName: '磁吸',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '普通磁吸',
    level3Category: '工业用机械式门锁...',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 40,
    date: '2025/02/11',
    inquiryOrQuoteNo: 'IQ166841',
    customerName: '雅科贝思精密机电(上海)...',
    salesPerson: '顾敏',
    replaceOrDesign: '设计',
    customerPartNo: '',
    yiwenOrTempPartNo: 'ZCPTSS-02-XX(P)',
    materialName: '支撑杆(右)',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '普通支撑',
    level3Category: '普通支撑',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 41,
    date: '2025/02/11',
    inquiryOrQuoteNo: 'IQ166708',
    customerName: '雅科贝思精密机电(上海)...',
    salesPerson: '顾敏',
    replaceOrDesign: '设计',
    customerPartNo: '',
    yiwenOrTempPartNo: 'ZCPTSS-01-XX(P)',
    materialName: '支撑杆(左)',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '普通支撑',
    level3Category: '普通支撑',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 42,
    date: '2025/02/12',
    inquiryOrQuoteNo: 'IQ168166',
    customerName: '赫联贸易 (上海) 有限...',
    salesPerson: '凌之源',
    replaceOrDesign: '替换',
    customerPartNo: '1091-91',
    yiwenOrTempPartNo: '120253025',
    materialName: '拉手',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '嵌入式拉手',
    level3Category: '嵌入式拉手',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 66,
    date: '2025/02/13',
    inquiryOrQuoteNo: 'IQ170036',
    customerName: '柯达电子(上海)有限公司',
    salesPerson: '凌之源',
    replaceOrDesign: '替换',
    customerPartNo: '500-14274A',
    yiwenOrTempPartNo: 'SBGDSS-01-XX(P)',
    materialName: '翼型旋钮 (带孔) GN 5...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '机械手柄',
    level3Category: '手柄',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 67,
    date: '2025/02/17',
    inquiryOrQuoteNo: 'IQ175632',
    customerName: '中微半导体设备 (上海...',
    salesPerson: '顾敏',
    replaceOrDesign: '替换',
    customerPartNo: '',
    yiwenOrTempPartNo: 'MSLGXX-XX(P)',
    materialName: '连杆门锁替换',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '连杆门锁',
    level3Category: '连杆门锁',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 68,
    date: '2025/02/17',
    inquiryOrQuoteNo: 'IQ175784',
    customerName: '梅特勒-托利多 (常州...',
    salesPerson: '徐骏',
    replaceOrDesign: '替换',
    customerPartNo: '24116333',
    yiwenOrTempPartNo: 'LSYXSS-XX(P)',
    materialName: 'Handle,W120 H39 D10 ...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '圆柱拉手',
    level3Category: '圆形拉手',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 72,
    date: '2025/02/19',
    inquiryOrQuoteNo: 'IQ178564',
    customerName: '卡尔迈耶(中国) 有限公司',
    salesPerson: '顾敏',
    replaceOrDesign: '替换',
    customerPartNo: '',
    yiwenOrTempPartNo: '120188874',
    materialName: '可调阻尼铰链，扭矩是...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '扭矩铰链',
    level3Category: '扭矩铰链',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 74,
    date: '2025/02/19',
    inquiryOrQuoteNo: 'IQ178665',
    customerName: '柯达电子(上海)有限公司',
    salesPerson: '凌之源',
    replaceOrDesign: '替换',
    customerPartNo: '326-00163',
    yiwenOrTempPartNo: '120253385',
    materialName: 'GN565.5-26-500-A-G...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '释手',
    level3Category: '拉手',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 75,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州...',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: 'PAAF508264',
    yiwenOrTempPartNo: '120253135',
    materialName: 'OJOP 703 L/C Stainl Al...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '拉动式门锁',
    level3Category: '拉动式门锁',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 76,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州...',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: 'PAAF220073',
    yiwenOrTempPartNo: '120253137',
    materialName: 'OJOP 702 L/C safety c...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '拉动式门锁',
    level3Category: '拉动式门锁',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 77,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州...',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: '08070311',
    yiwenOrTempPartNo: '120253139',
    materialName: 'OJOP 702 L/C Stainl Al...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '拉动式门锁',
    level3Category: '拉动式门锁',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    customerName: '瓦锡兰船用设备 (苏州...',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: '',
    yiwenOrTempPartNo: '120253141',
    materialName: 'Hook,Catch plate Large...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '工业用机械式门锁...',
    level3Category: '工业用机械式门锁...',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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
    id: 79,
    date: '2025/02/20',
    inquiryOrQuoteNo: 'IQ179918',
    customerName: '瓦锡兰船用设备 (苏州...',
    salesPerson: '方丽',
    replaceOrDesign: '替换',
    customerPartNo: 'PAAF256471',
    yiwenOrTempPartNo: '120253143',
    materialName: 'DAAF085300 OJOP 70...',
    brandOrPlatform: '',
    otherSpecialRequirements: '',
    productImage: '',
    replacementDifferences: '拉动式门锁',
    level3Category: '拉动式门锁',
    projectInfo: '',
    annualUsage: 0,
    customerTargetPrice: '',
    estimatedPotential: 0,
    moq: '',
    evanQuote: '',
    totalProjectAmount: 0,
    priority: '',
    actionOwner: '',
    sampleSubmissionStatus: '',
    sampleConfirmation: '',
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

const DealMaterialList: React.FC = () => {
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
    <div className="flex flex-col lg:flex-row gap-6 h-[600px]">
      {/* Metric Card */}
      <div className="w-full lg:w-1/4 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-center items-start">
        <p className="text-lg text-gray-500 font-medium mb-4">成交总金额</p>
        <p className="text-5xl font-black text-gray-800 dark:text-white tracking-tight">1,286,514</p>
        <div className="mt-6">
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
        </div>
      </div>

      {/* Table Section */}
      <div className="w-full lg:w-3/4 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">成交物料清单</h3>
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
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Record
            </button>
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filter
            </button>
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              Group By
            </button>
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
              </svg>
              Sort
            </button>
            <button className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              Row Height
            </button>
          </div>
        </div>
        
        <div className="overflow-auto flex-1">
          <table className="min-w-full text-xs text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
              <tr>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">
                  <input type="checkbox" className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50" />
                </th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">序号</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">日期</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">询价单号OR报价单号</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">客户名称</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">销售人员</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">替换/设计</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">客户零件号</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">义文零件号OR临时零件号</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">物料名称</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">替换品差异点产</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">三级分类</th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap bg-gray-50 dark:bg-gray-700">合计项目金额</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-3 py-2 whitespace-nowrap">
                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50" />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.id}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.date}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.inquiryOrQuoteNo}</td>
                  <td className="px-3 py-2 whitespace-nowrap max-w-xs truncate" title={row.customerName}>{row.customerName}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.salesPerson}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.replaceOrDesign}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.customerPartNo}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.yiwenOrTempPartNo}</td>
                  <td className="px-3 py-2 whitespace-nowrap max-w-xs truncate" title={row.materialName}>{row.materialName}</td>
                  <td className="px-3 py-2 whitespace-nowrap max-w-xs truncate" title={row.replacementDifferences}>{row.replacementDifferences}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.level3Category}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{row.totalProjectAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DealMaterialList;
