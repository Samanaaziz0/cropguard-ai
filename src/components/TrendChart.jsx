import {
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Area, ComposedChart,
} from 'recharts';
import { historicalData } from '../data/mockData';

export default function TrendChart({ history = historicalData }) {
  return (
    <div className="bg-white rounded-xl shadow-md border border-soil-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-soil-700 uppercase tracking-wide">
          30-Day Health & Rainfall Trend
        </h3>
        <div className="flex items-center gap-4 text-xs text-soil-500">
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-leaf-500 rounded" />
            NDVI
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-harvest-400 rounded" />
            Rainfall
          </span>
        </div>
      </div>

      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={history}
            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
          >
            <defs>
              <linearGradient id="ndviGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#349c34" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#349c34" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f99b0d" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#f99b0d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0ccab" opacity={0.5} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#8a6034' }}
              tickLine={false}
              axisLine={{ stroke: '#e0ccab' }}
              interval={4}
            />
            <YAxis
              yAxisId="ndvi"
              domain={[0, 1]}
              tick={{ fontSize: 10, fill: '#8a6034' }}
              tickLine={false}
              axisLine={{ stroke: '#e0ccab' }}
              label={{ value: 'NDVI', angle: -90, position: 'insideLeft', offset: 15, style: { fontSize: 10, fill: '#8a6034' } }}
            />
            <YAxis
              yAxisId="rain"
              orientation="right"
              domain={[0, 20]}
              tick={{ fontSize: 10, fill: '#8a6034' }}
              tickLine={false}
              axisLine={{ stroke: '#e0ccab' }}
              label={{ value: 'Rain (mm)', angle: 90, position: 'insideRight', offset: 15, style: { fontSize: 10, fill: '#8a6034' } }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e0ccab',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
              formatter={(value, name) => {
                if (name === 'ndvi') return [value.toFixed(3), 'NDVI'];
                if (name === 'rainfall') return [`${value} mm`, 'Rainfall'];
                return [value, name];
              }}
            />
            {/* Drought start reference line */}
            <ReferenceLine
              yAxisId="ndvi"
              x={history[14]?.date}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{ value: 'Drought', position: 'top', style: { fontSize: 9, fill: '#ef4444', fontWeight: 600 } }}
            />
            <Area
              yAxisId="ndvi"
              type="monotone"
              dataKey="ndvi"
              stroke="#349c34"
              strokeWidth={2.5}
              fill="url(#ndviGradient)"
              dot={false}
              activeDot={{ r: 4, fill: '#349c34', stroke: '#fff', strokeWidth: 2 }}
            />
            <Area
              yAxisId="rain"
              type="monotone"
              dataKey="rainfall"
              stroke="#f99b0d"
              strokeWidth={2}
              fill="url(#rainGradient)"
              dot={false}
              activeDot={{ r: 4, fill: '#f99b0d', stroke: '#fff', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Chart footnote */}
      <p className="text-[10px] text-soil-400 mt-2 text-center">
        Satellite data source: Sentinel-2 · Rainfall: CHIRPS estimate
      </p>
    </div>
  );
}
