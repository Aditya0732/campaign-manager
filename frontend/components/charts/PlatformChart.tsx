'use client';

import { useTheme } from 'next-themes';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface PlatformChartProps {
  data: { platform: string; count: number }[];
}

const PLATFORM_COLORS: Record<string, string> = {
  youtube: '#ef4444',
  reddit: '#f97316',
};

export function PlatformChart({ data }: PlatformChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const chartData = data.map(item => ({
    name: item.platform.charAt(0).toUpperCase() + item.platform.slice(1),
    value: item.count,
    platform: item.platform,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 sm:h-64 text-slate-400 dark:text-slate-500 text-sm">
        No placement data yet
      </div>
    );
  }

  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart 
        data={chartData} 
        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis 
          dataKey="name" 
          tick={{ fill: textColor, fontSize: 11 }}
          axisLine={{ stroke: gridColor }}
          tickLine={false}
        />
        <YAxis 
          tick={{ fill: textColor, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
          width={30}
        />
        <Tooltip 
          cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.1)' }}
          contentStyle={{ 
            backgroundColor: isDark ? '#1e293b' : '#1e293b', 
            border: 'none', 
            borderRadius: '8px',
            color: '#f8fafc',
            fontSize: '12px',
            padding: '8px 12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          }}
          labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
          itemStyle={{ color: '#f8fafc' }}
          formatter={(value: number) => [value, 'Count']}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={80}>
          {chartData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={PLATFORM_COLORS[entry.platform] || '#06b6d4'} 
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
