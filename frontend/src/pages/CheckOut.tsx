import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
interface ActiveVehicle {
  log_id: number;
  plate_number: string;
  owner_name: string | null;
  slot_name: string;
  slot_id: number;
  checkin_time: string;
}

const formatCheckinTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ---- Helper: tính thời gian đỗ xe ----
const getParkingDuration = (isoString: string): string => {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} phút`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}g ${rem}p` : `${hrs} giờ`;
};

const CheckOut: React.FC = () => {
  const [activeVehicles, setActiveVehicles] = useState<ActiveVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchActiveVehicles();
    // Refresh thời gian đỗ mỗi phút
    const timer = setInterval(() => forceUpdate(n => n + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchActiveVehicles = async () => {
    try {
      const res = await api.get('/vehicles/active');
      setActiveVehicles(res.data);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast.error('Không thể tải danh sách xe');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async (logId: number, plateNumber: string) => {
    setCheckingOut(logId);
    try {
      await api.post(`/checkout/${logId}`);
      toast.success(`Xe ${plateNumber} đã check-out thành công`);
      fetchActiveVehicles();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Check-out thất bại');
    } finally {
      setCheckingOut(null);
    }
  };

  // Lọc xe theo biển số hoặc tên chủ xe
  const filteredVehicles = activeVehicles.filter(v => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      v.plate_number.toLowerCase().includes(q) ||
      (v.owner_name ?? '').toLowerCase().includes(q) ||
      v.slot_name.toLowerCase().includes(q)
    );
  });

  if (loading) return <LoadingSpinner />;

  return (
    <>
      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap');

        .checkout-root {
          font-family: 'Be Vietnam Pro', sans-serif;
        }

        /* Ô tìm kiếm */
        .co-search {
          width: 100%;
          padding: 10px 16px 10px 44px;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          font-family: 'Be Vietnam Pro', sans-serif;
          font-size: 14px;
          color: #111827;
          background: #fff;
          transition: border-color .2s, box-shadow .2s;
          outline: none;
        }
        .co-search:focus {
          border-color: #D51C39;
          box-shadow: 0 0 0 3px rgba(213,28,57,.12);
        }

        /* Nút checkout */
        .co-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 18px;
          background: #D51C39;
          color: #fff;
          font-family: 'Be Vietnam Pro', sans-serif;
          font-size: 13px;
          font-weight: 600;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background .15s, transform .1s;
          white-space: nowrap;
        }
        .co-btn:hover { background: #b81730; }
        .co-btn:active { transform: scale(.97); }
        .co-btn:disabled {
          background: #f3a5b1;
          cursor: not-allowed;
          transform: none;
        }

        /* Hàng bảng hover */
        .co-tr:hover { background: #fdf2f4; }

        /* Badge thời gian */
        .co-badge-time {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .co-badge-time.short { background:#fef9c3; color:#854d0e; }
        .co-badge-time.mid   { background:#ffedd5; color:#9a3412; }
        .co-badge-time.long  { background:#fce7eb; color:#9f1239; }

        /* Ô slot */
        .co-slot-pill {
          display: inline-block;
          padding: 3px 10px;
          background: #fce7eb;
          color: #9f1239;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
        }

        /* Skeleton loader */
        .co-skeleton { animation: co-pulse 1.5s ease-in-out infinite; }
        @keyframes co-pulse {
          0%,100% { opacity:1; }
          50% { opacity:.4; }
        }

        /* Empty state illustration */
        .co-empty-icon {
          width: 72px; height: 72px;
          border-radius: 50%;
          background: #fce7eb;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px;
        }
      `}</style>

      <div className="checkout-root space-y-6">

        {/* ---- Header ---- */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 style={{ fontFamily: "'Be Vietnam Pro', sans-serif", fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>
              Check-out phương tiện
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
              Xử lý xe rời bãi và giải phóng vị trí đỗ
            </p>
          </div>

          {/* Stat nhỏ */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#fff',
            border: '1.5px solid #fce7eb',
            borderRadius: 10,
            padding: '10px 18px',
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 8,
              background: '#D51C39',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2"/>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                <line x1="12" y1="12" x2="12" y2="16"/>
                <line x1="10" y1="14" x2="14" y2="14"/>
              </svg>
            </div>
            <div>
              <p style={{ fontSize: 11, color: '#9ca3af', margin: 0, fontWeight: 500 }}>ĐANG TRONG BÃI</p>
              <p style={{ fontSize: 22, fontWeight: 700, color: '#D51C39', margin: 0, lineHeight: 1.1 }}>
                {activeVehicles.length}
              </p>
            </div>
          </div>
        </div>

        {/* ---- Card chính ---- */}
        <div style={{
          background: '#fff',
          border: '1.5px solid #f3f4f6',
          borderRadius: 14,
          overflow: 'hidden',
          boxShadow: '0 1px 4px rgba(0,0,0,.06)',
        }}>

          {/* Toolbar */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid #f3f4f6',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
              <svg style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                className="co-search"
                placeholder="Tìm biển số, chủ xe, vị trí..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Refresh */}
            <button
              onClick={() => { setLoading(true); fetchActiveVehicles(); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '9px 16px',
                background: '#fff',
                border: '1.5px solid #e5e7eb',
                borderRadius: 8,
                fontSize: 13, fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
                fontFamily: "'Be Vietnam Pro', sans-serif",
                transition: 'border-color .2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#D51C39')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
              </svg>
              Làm mới
            </button>
          </div>

          {/* ---- Trạng thái rỗng ---- */}
          {filteredVehicles.length === 0 ? (
            <div style={{ padding: '64px 32px', textAlign: 'center' }}>
              <div className="co-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D51C39" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" rx="1"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
              </div>
              <p style={{ fontSize: 15, fontWeight: 600, color: '#374151', margin: '0 0 6px' }}>
                {searchQuery ? 'Không tìm thấy xe nào' : 'Hiện không có xe trong bãi'}
              </p>
              <p style={{ fontSize: 13, color: '#9ca3af' }}>
                {searchQuery ? `Không khớp với "${searchQuery}"` : 'Tất cả vị trí đang trống'}
              </p>
            </div>
          ) : (
            <>
              {/* ---- Bảng xe ---- */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ background: '#fafafa', borderBottom: '1.5px solid #f3f4f6' }}>
                      {['Biển số xe', 'Chủ xe', 'Vị trí đỗ', 'Giờ vào', 'Thời gian đỗ', 'Thao tác'].map((h, i) => (
                        <th key={i} style={{
                          padding: '12px 16px',
                          textAlign: i === 5 ? 'center' : 'left',
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#6b7280',
                          letterSpacing: '.4px',
                          textTransform: 'uppercase',
                          whiteSpace: 'nowrap',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVehicles.map((v) => {
                      const diffMins = Math.floor((Date.now() - new Date(v.checkin_time).getTime()) / 60000);
                      const badgeClass = diffMins < 60 ? 'short' : diffMins < 180 ? 'mid' : 'long';

                      return (
                        <tr
                          key={v.log_id}
                          className="co-tr"
                          style={{
                            borderBottom: '1px solid #f9fafb',
                            transition: 'background .15s',
                          }}
                        >
                          {/* Biển số */}
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              display: 'inline-block',
                              padding: '4px 12px',
                              background: '#111827',
                              color: '#fff',
                              borderRadius: 6,
                              fontWeight: 700,
                              fontSize: 13,
                              letterSpacing: '.5px',
                            }}>
                              {v.plate_number}
                            </span>
                          </td>

                          {/* Chủ xe */}
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: '50%',
                                background: '#fce7eb',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 11, fontWeight: 700, color: '#D51C39',
                                flexShrink: 0,
                              }}>
                                {v.owner_name ? v.owner_name.charAt(0).toUpperCase() : '?'}
                              </div>
                              <span style={{ color: v.owner_name ? '#111827' : '#9ca3af', fontWeight: v.owner_name ? 500 : 400 }}>
                                {v.owner_name ?? 'Không rõ'}
                              </span>
                            </div>
                          </td>

                          {/* Vị trí */}
                          <td style={{ padding: '14px 16px' }}>
                            <span className="co-slot-pill">{v.slot_name}</span>
                          </td>

                          {/* Giờ vào */}
                          <td style={{ padding: '14px 16px', color: '#6b7280', fontSize: 13 }}>
                            {formatCheckinTime(v.checkin_time)}
                          </td>

                          {/* Thời gian đỗ */}
                          <td style={{ padding: '14px 16px' }}>
                            <span className={`co-badge-time ${badgeClass}`}>
                              {getParkingDuration(v.checkin_time)}
                            </span>
                          </td>

                          {/* Nút check-out */}
                          <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                            <button
                              className="co-btn"
                              disabled={checkingOut === v.log_id}
                              onClick={() => handleCheckout(v.log_id, v.plate_number)}
                            >
                              {checkingOut === v.log_id ? (
                                <>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                                    style={{ animation: 'spin 1s linear infinite' }}>
                                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                                  </svg>
                                  Đang xử lý...
                                </>
                              ) : (
                                <>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                                    <polyline points="16 17 21 12 16 7"/>
                                    <line x1="21" y1="12" x2="9" y2="12"/>
                                  </svg>
                                  Check-out
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Footer bảng */}
              <div style={{
                padding: '12px 20px',
                borderTop: '1px solid #f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <p style={{ fontSize: 13, color: '#9ca3af', margin: 0 }}>
                  {searchQuery
                    ? `Hiển thị ${filteredVehicles.length} / ${activeVehicles.length} xe`
                    : `Tổng cộng ${activeVehicles.length} xe đang trong bãi`}
                </p>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#9ca3af' }}>
                  <span>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#fef08a', marginRight: 5 }}/>
                    Dưới 1 giờ
                  </span>
                  <span>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#fdba74', marginRight: 5 }}/>
                    1–3 giờ
                  </span>
                  <span>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#fda4af', marginRight: 5 }}/>
                    Trên 3 giờ
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    </>
  );
};

export default CheckOut;