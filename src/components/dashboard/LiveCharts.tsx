import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { DryingHistoryPoint } from '../../types';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

export const LiveCharts: React.FC = () => {
  const { machineState, t } = useApp();
  const [activeTab, setActiveTab] = useState<'temp' | 'humidity' | 'weight'>('temp');
  const [history, setHistory] = useState<DryingHistoryPoint[]>([]);

  // Collect history points from live state
  useEffect(() => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newPoint: DryingHistoryPoint = {
      time: timeLabel,
      timestamp: Date.now(),
      temperature: machineState.temperature,
      humidity: machineState.humidity,
      weight: machineState.currentWeight,
      topTray: machineState.topTrayTemperature,
      middleTray: machineState.middleTrayTemperature,
      bottomTray: machineState.bottomTrayTemperature,
    };

    setHistory(prev => {
      const updated = [...prev, newPoint];
      // Keep last 30 data points for high density live view
      return updated.slice(-30);
    });
  }, [machineState.timestamp]);

  // Compute metric values based on selected tab
  const getValues = () => {
    if (activeTab === 'temp') {
      return history.map(h => h.temperature);
    } else if (activeTab === 'humidity') {
      return history.map(h => h.humidity);
    } else {
      return history.map(h => h.weight);
    }
  };

  const values = getValues();
  const currentValue = values.length > 0 ? values[values.length - 1] : 0;
  const initialValue = values.length > 0 ? values[0] : 0;
  const isRising = currentValue >= initialValue;

  const getMeta = () => {
    switch (activeTab) {
      case 'temp':
        return { label: t('chartTempTab'), unit: '°C', color: '#D97706', bg: 'bg-amber-50', border: 'border-amber-200' };
      case 'humidity':
        return { label: t('chartHumidityTab'), unit: '%', color: '#0284C7', bg: 'bg-sky-50', border: 'border-sky-200' };
      case 'weight':
        return { label: t('chartWeightTab'), unit: 'kg', color: '#059669', bg: 'bg-emerald-50', border: 'border-emerald-200' };
    }
  };

  const meta = getMeta();

  // Draw SVG Path
  const width = 600;
  const height = 180;
  const padding = 20;

  const minVal = values.length > 0 ? Math.min(...values) * 0.95 : 0;
  const maxVal = values.length > 0 ? Math.max(...values) * 1.05 : 100;
  const range = maxVal - minVal || 1;

  const pointsString = values
    .map((val, idx) => {
      const x = padding + (idx / Math.max(1, values.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-brand-primary" />
          <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
            {t('liveChartsTitle')}
          </h3>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-industrial-100 p-1 rounded-md text-xs font-semibold">
          <button
            onClick={() => setActiveTab('temp')}
            className={`px-3 py-1 rounded transition-colors ${
              activeTab === 'temp' ? 'bg-white text-amber-800 shadow-sm font-bold' : 'text-industrial-600 hover:text-industrial-900'
            }`}
          >
            {t('temperature')}
          </button>
          <button
            onClick={() => setActiveTab('humidity')}
            className={`px-3 py-1 rounded transition-colors ${
              activeTab === 'humidity' ? 'bg-white text-sky-800 shadow-sm font-bold' : 'text-industrial-600 hover:text-industrial-900'
            }`}
          >
            {t('humidity')}
          </button>
          <button
            onClick={() => setActiveTab('weight')}
            className={`px-3 py-1 rounded transition-colors ${
              activeTab === 'weight' ? 'bg-white text-emerald-800 shadow-sm font-bold' : 'text-industrial-600 hover:text-industrial-900'
            }`}
          >
            {t('currentWeight')}
          </button>
        </div>
      </div>

      {/* Chart Canvas / SVG Container */}
      <div className="relative">
        <div className="flex items-center justify-between mb-2 px-1">
          <div>
            <span className="text-2xl font-extrabold font-mono text-industrial-900">
              {currentValue} {meta.unit}
            </span>
            <span className="text-xs text-industrial-500 ml-2 font-mono">
              ({activeTab === 'temp' ? 'Chamber Avg' : activeTab === 'humidity' ? 'Relative Humidity' : 'Batch Load Cell'})
            </span>
          </div>

          <div className="flex items-center space-x-1 text-xs font-semibold">
            {isRising ? (
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-sky-600" />
            )}
            <span className={isRising ? 'text-emerald-700' : 'text-sky-700'}>
              {isRising ? 'Increasing' : 'Decreasing'}
            </span>
          </div>
        </div>

        {/* SVG Sparkline Graph */}
        <div className={`w-full border ${meta.border} ${meta.bg} rounded-lg p-2 overflow-hidden`}>
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
            {/* Horizontal Grid lines */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1" />
            <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" strokeDasharray="3 3" strokeWidth="1" />

            {/* Polyline Graph */}
            {values.length > 1 && (
              <polyline
                fill="none"
                stroke={meta.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pointsString}
              />
            )}

            {/* Data points */}
            {values.map((val, idx) => {
              const x = padding + (idx / Math.max(1, values.length - 1)) * (width - 2 * padding);
              const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
              const isLatest = idx === values.length - 1;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r={isLatest ? "5" : "2.5"}
                  fill={isLatest ? meta.color : '#ffffff'}
                  stroke={meta.color}
                  strokeWidth={isLatest ? "3" : "1.5"}
                />
              );
            })}
          </svg>
        </div>

        {/* Axis Labels */}
        <div className="flex justify-between text-[10px] text-industrial-400 font-mono mt-1 px-1">
          <span>{history.length > 0 ? history[0].time : '00:00:00'}</span>
          <span>Live Update (1s)</span>
          <span>{history.length > 0 ? history[history.length - 1].time : 'Now'}</span>
        </div>
      </div>
    </div>
  );
};
