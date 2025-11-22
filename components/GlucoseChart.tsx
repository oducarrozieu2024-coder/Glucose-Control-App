import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { GlucoseReading } from '../types';

interface GlucoseChartProps {
  data: GlucoseReading[];
  height?: number;
}

export const GlucoseChart: React.FC<GlucoseChartProps> = ({ data, height = 300 }) => {
  // Format data for chart
  const chartData = data.map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: d.value,
    originalTimestamp: d.timestamp
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="text-lg font-bold text-teal-600">
            {payload[0].value} <span className="text-xs text-slate-400">mg/dL</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: '100%', height }} className="bg-white rounded-2xl shadow-sm p-2">
      <ResponsiveContainer>
        <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 10, fill: '#94a3b8' }} 
            interval="preserveStartEnd"
            minTickGap={30}
          />
          <YAxis 
            domain={[40, 350]} 
            tick={{ fontSize: 10, fill: '#94a3b8' }} 
            tickCount={5}
          />
          <Tooltip content={<CustomTooltip />} />
          
          {/* Target Range visual aid */}
          <ReferenceLine y={180} stroke="#cbd5e1" strokeDasharray="3 3" label={{ position: 'insideRight', value: 'High', fontSize: 10, fill: '#94a3b8' }} />
          <ReferenceLine y={70} stroke="#cbd5e1" strokeDasharray="3 3" label={{ position: 'insideRight', value: 'Low', fontSize: 10, fill: '#94a3b8' }} />
          
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#0d9488" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorGlucose)" 
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
