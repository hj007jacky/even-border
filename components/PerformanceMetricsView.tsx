import React from 'react';
import { Metric } from '../performanceData';

interface PerformanceMetricsViewProps {
    title: string;
    metrics: Metric[];
}

const PerformanceMetricsView: React.FC<PerformanceMetricsViewProps> = ({ title, metrics }) => {
    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {metrics.map((metric, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 leading-tight">
                                {metric.name}
                            </h3>
                            {metric.source && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    {metric.source}
                                </span>
                            )}
                        </div>
                        
                        {metric.target !== undefined && (
                            <div className="mb-4">
                                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">目标值</span>
                                <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">
                                    {typeof metric.target === 'number' && metric.target <= 1 && metric.target > 0 
                                        ? `${(metric.target * 100).toLocaleString()}%` 
                                        : metric.target}
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            {metric.formula && (
                                <div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold block mb-1">计算公式</span>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 font-mono bg-gray-50 dark:bg-gray-700/50 p-2 rounded border border-gray-100 dark:border-gray-600/50">
                                        {metric.formula}
                                    </p>
                                </div>
                            )}
                            
                            {metric.description && (
                                <div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold block mb-1">指标说明</span>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-line">
                                        {metric.description}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PerformanceMetricsView;
