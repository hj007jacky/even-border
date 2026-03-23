import React from 'react';
import type { TimelinessScatterData } from '../types';

interface TimelinessDetailsTableProps {
  data: TimelinessScatterData[];
}

const COLOR_PALETTES: { [key: string]: string[] } = {
  '1.1': ['#8884d8', '#a39ee8', '#6d66c8', '#5751b8'], // Purple shades for 商机处理
  '1.2': ['#82ca9d', '#a1d8bb', '#63bc7e', '#45ad60'], // Green shades for 询价处理
  '1.3': ['#ffc658', '#ffd47a', '#f2b83a', '#e6a917'], // Yellow shades for 报价处理
};

const TimelinessDetailsTable: React.FC<TimelinessDetailsTableProps> = ({ data }) => {
  const colorMap = new Map<string, string>();
  const level2Counters: { [key: string]: number } = {};

  // This logic should be identical to the one in TimelinessChart to ensure colors match
  data.forEach(d => {
    if (level2Counters[d.level2Id] === undefined) {
      level2Counters[d.level2Id] = 0;
    }
    const palette = COLOR_PALETTES[d.level2Id] || ['#cccccc'];
    const colorIndex = level2Counters[d.level2Id] % palette.length;
    colorMap.set(d.name, palette[colorIndex]);
    level2Counters[d.level2Id]++;
  });

  if (data.length === 0) {
    return (
      <div className="mt-4 text-center text-gray-500 dark:text-gray-400">
        没有可显示的数据。
      </div>
    );
  }

  // Use a unique set of names to avoid duplicate legend items
  const uniqueItems = Array.from(new Set(data.map(item => item.name)))
    .map(name => {
      return data.find(item => item.name === name)!;
    });

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
      {uniqueItems.map((item) => (
        <div key={item.name} className="flex items-center">
          <span
            className="h-3 w-3 rounded-full inline-block mr-2 flex-shrink-0"
            style={{ backgroundColor: colorMap.get(item.name) || '#cccccc' }}
          ></span>
          <span>{item.name}</span>
        </div>
      ))}
    </div>
  );
};

export default TimelinessDetailsTable;
