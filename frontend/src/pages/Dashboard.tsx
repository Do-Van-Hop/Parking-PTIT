import React, { useEffect, useState } from 'react';
import api from '../api';
import StatCard from '../components/StatCard';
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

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

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [hourlyData, setHourlyData] = useState<HourlyData | null>(null);
  const [occupancyData, setOccupancyData] = useState<OccupancyItem[] | null>(null);
  const [loading, setLoading] = useState(true);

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

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Số lượt xe theo giờ hôm nay' },
    },
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Tỷ lệ lấp đầy 7 ngày qua (%)' },
    },
  };

  const lineData = hourlyData ? {
    labels: hourlyData.labels,
    datasets: [
      {
        label: 'Số xe check-in',
        data: hourlyData.data,
        borderColor: '#D51C39',
        backgroundColor: 'rgba(213, 28, 57, 0.1)',
        tension: 0.3,
        fill: true,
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
        borderRadius: 8,
      },
    ],
  } : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Tổng số slot" value={summary?.totalSlots || 0} icon={LayoutDashboard} color="blue" />
        <StatCard title="Slot trống" value={summary?.available || 0} icon={SquareParking} color="green" />
        <StatCard title="Slot có xe" value={summary?.occupied || 0} icon={Car} color="red" />
        <StatCard title="Xe hôm nay" value={summary?.vehiclesToday || 0} icon={TrendingUp} color="yellow" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          {lineData ? <Line options={lineOptions} data={lineData} /> : <p>No data</p>}
        </div>
        <div className="card">
          {barData ? <Bar options={barOptions} data={barData} /> : <p>No data</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;