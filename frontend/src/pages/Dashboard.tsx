import React, { useEffect, useState } from 'react';
import api from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import { LayoutDashboard, SquareParking, Car, TrendingUp } from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
);

interface Summary {
  totalSlots: number;
  available: number;
  occupied: number;
  vehiclesToday: number;
}

interface HourlyData {
  labels: string[];
  data: number[];
}

interface OccupancyItem {
  date: string;
  occupancyRate: number;
}

// ---- Stat card config ----
interface StatConfig {
  title: string;
  value: number;
  icon: React.ElementType;
  accent: string;
  iconBg: string;
  border: string;
  subLabel?: string;
}

const Dashboard: React.FC = () => {
  const [summary, setSummary]           = useState<Summary | null>(null);
  const [hourlyData, setHourlyData]     = useState<HourlyData | null>(null);
  const [occupancyData, setOccupancyData] = useState<OccupancyItem[] | null>(null);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [summaryRes, hourlyRes, occupancyRes] = await Promise.all([
        api.get('/stats/summary'),
        api.get('/stats/hourly'),
        api.get('/stats/occupancy'),
      ]);
      setSummary(summaryRes.data);
      setHourlyData(hourlyRes.data);
      setOccupancyData(occupancyRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  // ---- Tính tỉ lệ lấp đầy để hiển thị phụ ----
  const occupancyRate = summary && summary.totalSlots > 0
    ? Math.round((summary.occupied / summary.totalSlots) * 100)
    : 0;

  // ---- Stat cards config ----
  const stats: StatConfig[] = [
    {
      title: 'Tổng số slot',
      value: summary?.totalSlots || 0,
      icon: LayoutDashboard,
      accent: '#1d4ed8',
      iconBg: '#eff6ff',
      border: '#dbeafe',
    },
    {
      title: 'Slot trống',
      value: summary?.available || 0,
      icon: SquareParking,
      accent: '#15803d',
      iconBg: '#f0fdf4',
      border: '#bbf7d0',
    },
    {
      title: 'Slot có xe',
      value: summary?.occupied || 0,
      icon: Car,
      accent: '#D51C39',
      iconBg: '#fce7eb',
      border: '#fecdd3',
      subLabel: `Lấp đầy ${occupancyRate}%`,
    },
    {
      title: 'Xe hôm nay',
      value: summary?.vehiclesToday || 0,
      icon: TrendingUp,
      accent: '#b45309',
      iconBg: '#fffbeb',
      border: '#fde68a',
    },
  ];

  // ---- Chart options ----
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 12 },
          color: '#6b7280',
          boxWidth: 12,
          padding: 16,
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#111827',
        titleFont: { family: "'Be Vietnam Pro', sans-serif", size: 12 },
        bodyFont:  { family: "'Be Vietnam Pro', sans-serif", size: 13 },
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        ticks: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 11 },
          color: '#9ca3af',
        },
        grid: { color: '#f3f4f6' },
      },
      y: {
        ticks: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 11 },
          color: '#9ca3af',
        },
        grid: { color: '#f3f4f6' },
        beginAtZero: true,
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 12 },
          color: '#6b7280',
          boxWidth: 12,
          padding: 16,
        },
      },
      title: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        titleFont: { family: "'Be Vietnam Pro', sans-serif", size: 12 },
        bodyFont:  { family: "'Be Vietnam Pro', sans-serif", size: 13 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` ${ctx.parsed.y}%`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 11 },
          color: '#9ca3af',
        },
        grid: { display: false },
      },
      y: {
        ticks: {
          font: { family: "'Be Vietnam Pro', sans-serif", size: 11 },
          color: '#9ca3af',
          callback: (v: any) => `${v}%`,
        },
        grid: { color: '#f3f4f6' },
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const lineData = hourlyData ? {
    labels: hourlyData.labels,
    datasets: [
      {
        label: 'Số xe check-in',
        data: hourlyData.data,
        borderColor: '#D51C39',
        backgroundColor: 'rgba(213,28,57,0.08)',
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#D51C39',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  } : null;

  const barData = occupancyData ? {
    labels: occupancyData.map(d => d.date.slice(5)),
    datasets: [
      {
        label: 'Tỷ lệ lấp đầy (%)',
        data: occupancyData.map(d => d.occupancyRate),
        backgroundColor: '#FF6060',
        hoverBackgroundColor: '#D51C39',
        borderRadius: 7,
        borderSkipped: false,
      },
    ],
  } : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap');

        .db-root {
          font-family: 'Be Vietnam Pro', sans-serif;
        }

        /* Stat card hover */
        .db-stat-card {
          background: #fff;
          border-radius: 13px;
          padding: 20px;
          border: 1.5px solid #f3f4f6;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          transition: transform .2s, box-shadow .2s;
          box-shadow: 0 1px 3px rgba(0,0,0,.05);
        }
        .db-stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(0,0,0,.09);
        }

        /* Chart card */
        .db-chart-card {
          background: #fff;
          border-radius: 13px;
          border: 1.5px solid #f3f4f6;
          padding: 20px;
          box-shadow: 0 1px 3px rgba(0,0,0,.05);
        }

        .db-chart-title {
          font-size: 14px;
          font-weight: 700;
          color: #111827;
          margin: 0 0 4px;
        }

        .db-chart-sub {
          font-size: 12px;
          color: #9ca3af;
          margin: 0 0 18px;
        }

        /* Progress bar lấp đầy */
        .db-progress-bg {
          height: 6px;
          background: #f3f4f6;
          border-radius: 99px;
          overflow: hidden;
          margin-top: 10px;
        }
        .db-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #D51C39, #FF6060);
          border-radius: 99px;
          transition: width .6s ease;
        }
      `}</style>

      <div className="db-root space-y-6">

        {/* ---- Header ---- */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: "'Be Vietnam Pro',sans-serif", fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
              Dashboard
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
              Tổng quan hoạt động bãi đỗ xe hôm nay
            </p>
          </div>

          {/* Ngày hiện tại */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 14px',
            background: '#fce7eb',
            borderRadius: 8,
            fontSize: 13, fontWeight: 600, color: '#9f1239',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
          </div>
        </div>

        {/* ---- Stat cards ---- */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="db-stat-card" style={{ borderColor: s.border }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '.4px' }}>
                    {s.title}
                  </p>
                  <p style={{ fontSize: 30, fontWeight: 700, color: s.accent, margin: 0, lineHeight: 1.1 }}>
                    {s.value.toLocaleString('vi-VN')}
                  </p>
                  {s.subLabel && (
                    <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{s.subLabel}</p>
                  )}
                </div>
                <div style={{
                  width: 44, height: 44, borderRadius: 10,
                  background: s.iconBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={22} color={s.accent} />
                </div>
              </div>
            );
          })}
        </div>

        {/* ---- Thanh lấp đầy tổng quan ---- */}
        <div style={{
          background: '#fff',
          border: '1.5px solid #f3f4f6',
          borderRadius: 13,
          padding: '16px 20px',
          display: 'flex', alignItems: 'center', gap: 20,
          boxShadow: '0 1px 3px rgba(0,0,0,.05)',
        }}>
          <div style={{ flexShrink: 0 }}>
            <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 2px', fontWeight: 600, letterSpacing: '.4px', textTransform: 'uppercase' }}>
              Tỷ lệ lấp đầy hiện tại
            </p>
            <p style={{ fontSize: 26, fontWeight: 700, color: '#D51C39', margin: 0, lineHeight: 1 }}>
              {occupancyRate}%
            </p>
          </div>
          <div style={{ flex: 1 }}>
            <div className="db-progress-bg">
              <div className="db-progress-fill" style={{ width: `${occupancyRate}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: '#9ca3af' }}>
              <span>{summary?.occupied || 0} slot đang có xe</span>
              <span>{summary?.available || 0} slot còn trống</span>
            </div>
          </div>
        </div>

        {/* ---- Charts ---- */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>

          {/* Line chart */}
          <div className="db-chart-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
              <div>
                <p className="db-chart-title">Lưu lượng xe theo giờ</p>
                <p className="db-chart-sub">Số lượt check-in trong ngày hôm nay</p>
              </div>
              <div style={{
                padding: '4px 10px', background: '#fce7eb',
                borderRadius: 6, fontSize: 11, fontWeight: 700, color: '#D51C39',
              }}>
                Hôm nay
              </div>
            </div>
            {lineData
              ? <Line options={lineOptions} data={lineData} />
              : <p style={{ color: '#9ca3af', textAlign: 'center', padding: '32px 0', fontSize: 13 }}>Chưa có dữ liệu</p>
            }
          </div>

          {/* Bar chart */}
          <div className="db-chart-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
              <div>
                <p className="db-chart-title">Tỷ lệ lấp đầy theo ngày</p>
                <p className="db-chart-sub">7 ngày gần nhất (%)</p>
              </div>
              <div style={{
                padding: '4px 10px', background: '#fff7ed',
                borderRadius: 6, fontSize: 11, fontWeight: 700, color: '#c2410c',
              }}>
                7 ngày
              </div>
            </div>
            {barData
              ? <Bar options={barOptions} data={barData} />
              : <p style={{ color: '#9ca3af', textAlign: 'center', padding: '32px 0', fontSize: 13 }}>Chưa có dữ liệu</p>
            }
          </div>
        </div>

      </div>
    </>
  );
};

export default Dashboard;