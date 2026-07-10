/* eslint-disable react/prop-types */
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { 
  fetchAnalyticsOverview, 
  fetchAnalyticsFields, 
  fetchAnalyticsTrends, 
  fetchAnalyticsUserStats 
} from '../lib/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import './AnalyticsDashboard.css';

// ── Color palette for charts ──
const COLORS = ['#a78bfa', '#818cf8', '#6366f1', '#34d399', '#f472b6', '#38bdf8', '#fbbf24'];

const PERIODS = [
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
  { label: '90 days', value: '90d' },
  { label: 'All time', value: 'all' },
];

// ── Custom tooltip component for Recharts ──
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="tooltip-value" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

function AnalyticsDashboard() {
  const { token, API_URL } = useAuth();
  const [period, setPeriod] = useState('30d');

  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => fetchAnalyticsOverview(API_URL, token)
  });

  const { data: fields, isLoading: loadingFields } = useQuery({
    queryKey: ['analytics', 'fields', period],
    queryFn: () => fetchAnalyticsFields(API_URL, token, period)
  });

  const { data: trends, isLoading: loadingTrends } = useQuery({
    queryKey: ['analytics', 'trends', period],
    queryFn: () => fetchAnalyticsTrends(API_URL, token, period)
  });

  const { data: userStats, isLoading: loadingUserStats } = useQuery({
    queryKey: ['analytics', 'userStats'],
    queryFn: () => fetchAnalyticsUserStats(API_URL, token)
  });

  const loading = loadingOverview || loadingFields || loadingTrends || loadingUserStats;

  // ── Stat card data ──
  const statCards = [
    {
      icon: '📄',
      value: overview?.totalImages ?? 0,
      label: 'Images Processed',
    },
    {
      icon: '🛡️',
      value: overview?.totalFieldsRedacted ?? 0,
      label: 'Fields Redacted',
    },
    {
      icon: '👥',
      value: overview?.uniqueUsers ?? 0,
      label: 'Active Users',
    },
    {
      icon: '📊',
      value: userStats?.overview?.totalImages ?? 0,
      label: 'Your Scans',
    },
  ];

  return (
    <div className="analytics-wrap">
      {/* ── Header ── */}
      <header className="analytics-header">
        <h1>Analytics Dashboard</h1>
        <p>Real-time insights into your privacy protection activity</p>

        <div className="period-selector">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              className={`period-btn ${period === p.value ? 'active' : ''}`}
              onClick={() => setPeriod(p.value)}
            >
              {p.label}
            </button>
          ))}
          <button 
            className="period-btn export-btn" 
            onClick={() => window.open(`${API_URL}/api/analytics/export?format=csv&token=${token}`)}
          >
            Export CSV
          </button>
        </div>
      </header>

      {loading ? (
        <div className="analytics-loading">
          <div className="spinner" />
          <span>Loading analytics...</span>
        </div>
      ) : (
        <>
          {/* ── Stat Cards ── */}
          <div className="stats-grid">
            {statCards.map((stat, i) => (
              <div key={i} className="stat-card">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-value">{stat.value.toLocaleString()}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* ── Charts ── */}
          <div className="charts-grid">
            {/* Volume Trends — Line Chart */}
            <div className="chart-card full-width">
              <h3>Redaction Activity</h3>
              <p className="chart-subtitle">Images processed and fields redacted over time</p>
              {trends.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      fontSize={12}
                      tickLine={false}
                    />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      name="Images"
                      stroke="#a78bfa"
                      strokeWidth={2}
                      dot={{ r: 4, fill: '#a78bfa' }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="fieldsRedacted"
                      name="Fields Redacted"
                      stroke="#34d399"
                      strokeWidth={2}
                      dot={{ r: 4, fill: '#34d399' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="analytics-empty">
                  <p>No activity data for this period</p>
                </div>
              )}
            </div>

            {/* Field Distribution — Pie Chart */}
            <div className="chart-card">
              <h3>Field Distribution</h3>
              <p className="chart-subtitle">Types of sensitive fields redacted</p>
              {fields.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={fields}
                      dataKey="count"
                      nameKey="fieldType"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      innerRadius={55}
                      paddingAngle={3}
                      label={({ fieldType, percentage }) =>
                        `${fieldType} (${percentage}%)`
                      }
                      labelLine={{ stroke: '#64748b' }}
                    >
                      {fields.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="analytics-empty">
                  <p>No field data available</p>
                </div>
              )}
            </div>

            {/* Field Breakdown — Bar Chart */}
            <div className="chart-card">
              <h3>Top Redacted Fields</h3>
              <p className="chart-subtitle">Count by field type</p>
              {fields.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={fields.slice(0, 7)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis type="number" stroke="#64748b" fontSize={12} />
                    <YAxis
                      type="category"
                      dataKey="fieldType"
                      stroke="#64748b"
                      fontSize={12}
                      width={80}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Redactions" radius={[0, 6, 6, 0]}>
                      {fields.slice(0, 7).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="analytics-empty">
                  <p>No field data available</p>
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="chart-card full-width">
              <h3>Recent Activity</h3>
              <p className="chart-subtitle">Your latest redaction operations</p>
              {userStats?.recentActivity?.length > 0 ? (
                <div className="activity-list">
                  {userStats.recentActivity.map((item, i) => (
                    <div key={i} className="activity-item">
                      <div className="activity-dot" />
                      <div className="activity-info">
                        <div className="activity-text">
                          Image processed
                          {item.fieldsRedacted?.length > 0 && (
                            <> — {item.fieldsRedacted.join(', ')}</>
                          )}
                        </div>
                        <div className="activity-date">
                          {new Date(item.uploadDate).toLocaleString()}
                        </div>
                      </div>
                      <span className="activity-badge">
                        {item.fieldsRedacted?.length || 0} fields
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="analytics-empty">
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AnalyticsDashboard;
