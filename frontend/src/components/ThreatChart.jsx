import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

export const AreaThreatChart = ({ data }) => {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00ccff" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#00ccff" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff003c" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#ff003c" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1f2d4d" strokeDasharray="3 3" opacity={0.3} />
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickLine={{ stroke: '#1f2d4d' }}
          />
          <YAxis 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickLine={{ stroke: '#1f2d4d' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#121a2e', 
              borderColor: '#1f2d4d', 
              borderRadius: '4px',
              fontFamily: 'JetBrains Mono',
              fontSize: '11px',
              color: '#f8fafc'
            }}
          />
          <Legend 
            wrapperStyle={{ 
              fontSize: '10px', 
              fontFamily: 'JetBrains Mono',
              paddingTop: '10px'
            }} 
          />
          <Area 
            type="monotone" 
            dataKey="Scans" 
            stroke="#00ccff" 
            fillOpacity={1} 
            fill="url(#colorScans)" 
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="Threats" 
            stroke="#ff003c" 
            fillOpacity={1} 
            fill="url(#colorThreats)" 
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const BarThreatChart = ({ data }) => {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid stroke="#1f2d4d" strokeDasharray="3 3" opacity={0.3} />
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickLine={{ stroke: '#1f2d4d' }}
          />
          <YAxis 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            tickLine={{ stroke: '#1f2d4d' }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#121a2e', 
              borderColor: '#1f2d4d', 
              borderRadius: '4px',
              fontFamily: 'JetBrains Mono',
              fontSize: '11px',
              color: '#f8fafc'
            }}
          />
          <Legend 
            wrapperStyle={{ 
              fontSize: '10px', 
              fontFamily: 'JetBrains Mono',
              paddingTop: '10px'
            }} 
          />
          <Bar dataKey="scans" name="Scans Completed" fill="#00ccff" radius={[4, 4, 0, 0]} barSize={25} />
          <Bar dataKey="threats" name="Threats Flagged" fill="#ff003c" radius={[4, 4, 0, 0]} barSize={25} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
