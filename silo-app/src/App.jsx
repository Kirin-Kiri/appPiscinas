import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { Home, Activity, Settings, Droplets, FlaskConical, Thermometer, Wind, FileText, Wifi, WifiOff, Battery, BatteryCharging, AlertTriangle, CheckCircle, Clock, Info, ChevronRight, Cpu, MapPin, Bell, Trash2, Check } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceArea, ComposedChart, Bar } from 'recharts'
import './App.css'

// ============ DATOS MOCK ============

const mockPools = [
  { 
    id: 1, 
    name: 'Piscina Principal', 
    address: 'C/ Mayor 12', 
    status: 'ok', 
    lastUpdate: '5 min',
    hasIoT: true,
    poolData: {
      titular: 'Ayuntamiento de Ejemplo',
      nRegistro: 'R-2023-001',
      volumen: 250000,
      profundidadMax: 2.5,
      profundidadMin: 1.2,
      tipoVaso: 'Piscina recreativa',
      sistemaTratamiento: 'Cloro + UV',
      fechaAlta: '2020-03-15',
      superficie: 125,
      caudal: 45000,
    }
  },
  { 
    id: 2, 
    name: 'Spa & Jacuzzi', 
    address: 'C/ Mayor 12', 
    status: 'warning', 
    lastUpdate: '15 min',
    hasIoT: true,
    poolData: {
      titular: 'Ayuntamiento de Ejemplo',
      nRegistro: 'R-2023-002',
      volumen: 8000,
      profundidadMax: 1.0,
      profundidadMin: 0.8,
      tipoVaso: 'Spa',
      sistemaTratamiento: 'Cloro salino',
      fechaAlta: '2020-03-15',
      superficie: 25,
      caudal: 15000,
    }
  },
  { 
    id: 3, 
    name: 'Piscina Infantil', 
    address: 'C/ Rosario 5', 
    status: 'ok', 
    lastUpdate: '1h',
    hasIoT: false,
    poolData: {
      titular: 'Club Deportivo Rosario',
      nRegistro: 'R-2021-045',
      volumen: 45000,
      profundidadMax: 0.8,
      profundidadMin: 0.4,
      tipoVaso: 'Piscina infantil',
      sistemaTratamiento: 'Cloro',
      fechaAlta: '2019-06-01',
      superficie: 60,
      caudal: 25000,
    }
  },
]

const mockVessels = [
  { id: 1, name: 'Vaso Principal', type: 'Piscina', volume: 25000 },
  { id: 2, name: 'Vaso Pequeño', type: 'Piscina', volume: 8000 },
  { id: 3, name: 'Jacuzzi', type: 'Spa', volume: 2000 },
]

const mockParams = [
  { id: 'ph', label: 'pH', value: 7.2, unit: '', status: 'ok', origin: 'iot', min: 6.5, max: 8.0 },
  { id: 'temp', label: 'Temp', value: 26.5, unit: '°C', status: 'ok', origin: 'iot', min: 24, max: 30 },
  { id: 'cloro', label: 'Cloro', value: 1.2, unit: 'mg/L', status: 'ok', origin: 'iot', min: 0.5, max: 2.0 },
  { id: 'co2', label: 'CO2', value: 28, unit: 'mg/L', status: 'warning', origin: 'manual', min: 20, max: 60 },
  { id: 'alcalinidad', label: 'Alcalin.', value: 120, unit: 'mg/L', status: 'ok', origin: 'manual', min: 80, max: 150 },
  { id: 'turby', label: 'Turbidez', value: 1.2, unit: 'NTU', status: 'danger', origin: 'iot', min: 0, max: 1 },
]

const mockSensors = [
  { id: 'WQS-001', modelo: 'Dragino WQS-CB', tipo: 'pH/Temp/EC', estado: 'online', bateria: 85, ultimoContacto: '5 min', vaso: 'Vaso Principal' },
  { id: 'BC-002', modelo: 'Blue Connect Plus', tipo: 'pH/Cloro/Temp', estado: 'online', bateria: 62, ultimoContacto: '15 min', vaso: 'Spa & Jacuzzi' },
  { id: 'ESP-003', modelo: 'ESP32 DIY', tipo: 'Temp', estado: 'offline', bateria: 0, ultimoContacto: '2 horas', vaso: 'Vaso Principal' },
]

const mockHistory = {
  ph: [
    { date: '20/02', value: 7.1 }, { date: '21/02', value: 7.2 }, { date: '22/02', value: 7.3 },
    { date: '23/02', value: 7.1 }, { date: '24/02', value: 7.2 }, { date: '25/02', value: 7.4 },
    { date: '26/02', value: 7.2 },
  ],
  temp: [
    { date: '20/02', value: 25 }, { date: '21/02', value: 25.5 }, { date: '22/02', value: 26 },
    { date: '23/02', value: 26.5 }, { date: '24/02', value: 26 }, { date: '25/02', value: 25.5 },
    { date: '26/02', value: 26.5 },
  ],
  cloro: [
    { date: '20/02', value: 1.0 }, { date: '21/02', value: 1.1 }, { date: '22/02', value: 1.2 },
    { date: '23/02', value: 1.0 }, { date: '24/02', value: 1.3 }, { date: '25/02', value: 1.1 },
    { date: '26/02', value: 1.2 },
  ],
  turby: [
    { date: '20/02', value: 0.5 }, { date: '21/02', value: 0.6 }, { date: '22/02', value: 0.8 },
    { date: '23/02', value: 0.9 }, { date: '24/02', value: 1.1 }, { date: '25/02', value: 1.0 },
    { date: '26/02', value: 1.2 },
  ],
}

const mockNotifications = [
  { id: 1, type: 'danger', title: 'Turbidez fuera de rango', message: 'Valor: 1.2 NTU (máx: 1.0)', pool: 'Piscina Principal', vessel: 'Vaso Principal', time: '5 min', read: false },
  { id: 2, type: 'warning', title: 'CO2 elevado', message: 'Valor: 28 mg/L (máx: 25)', pool: 'Piscina Principal', vessel: 'Vaso Principal', time: '15 min', read: false },
  { id: 3, type: 'info', title: 'Sensor desconectado', message: 'ESP-003 sin contacto durante 2 horas', pool: 'Piscina Principal', vessel: 'Vaso Principal', time: '2 horas', read: true },
  { id: 4, type: 'success', title: 'Parámetros normalizados', message: 'pH dentro del rango óptimo', pool: 'Spa & Jacuzzi', vessel: 'Spa', time: '1 hora', read: true },
  { id: 5, type: 'warning', title: 'Batería baja', message: 'Sensor BC-002 al 15%', pool: 'Spa & Jacuzzi', vessel: 'Spa', time: '3 horas', read: true },
]

const paramConfig = {
  ph: { label: 'pH', color: '#0077B6', min: 6.5, max: 8.0, optimal: 7.2, warningMin: 7.0, warningMax: 7.5 },
  temp: { label: 'Temperatura', color: '#EF4444', min: 24, max: 30, optimal: 26, warningMin: 25, warningMax: 28 },
  cloro: { label: 'Cloro Libre', color: '#10B981', min: 0.5, max: 2.0, optimal: 1.2, warningMin: 0.8, warningMax: 1.5 },
  turby: { label: 'Turbidez', color: '#8B5CF6', min: 0, max: 1, optimal: 0.5, warningMin: 0, warningMax: 0.8 },
  co2: { label: 'CO2', color: '#F59E0B', min: 20, max: 60, optimal: 30, warningMin: 25, warningMax: 50 },
}

// ============ COMPONENTES ============

function Login() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)

  const handleSubmit = (e) => {
    e.preventDefault()
    navigate('/dashboard')
  }

  return (
    <div className="login-screen">
      <div className="login-logo">
        <Droplets size={56} />
        <h1>SILOÉ</h1>
        <p>Gestión de Piscinas</p>
      </div>
      <div className="login-form">
        <h2 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>{isLogin ? 'Iniciar Sesión' : 'Registrarse'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" className="form-input" placeholder="correo@ejemplo.com" />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary btn-full">
            {isLogin ? 'Entrar' : 'Crear Cuenta'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.85rem' }}>
          {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
          <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Regístrate' : 'Inicia sesión'}
          </span>
        </p>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const alerts = mockNotifications.filter(n => n.type === 'danger' || n.type === 'warning')

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <h1>Mis Piscinas</h1>
          <button className="back-btn" onClick={() => navigate('/settings')}>
            <Settings size={18} />
          </button>
        </div>
      </div>
      <div className="content">
        {alerts.length > 0 && (
          <div className="alerts-summary">
            <div className="alerts-summary-header">
              <AlertTriangle size={16} />
              <span>{alerts.length} alerta{alerts.length > 1 ? 's' : ''}</span>
            </div>
            {alerts.slice(0, 2).map(alert => (
              <div key={alert.id} className={`alert-card-mini ${alert.type}`} onClick={() => navigate('/notifications')}>
                <div className="alert-card-mini-content">
                  <span className="alert-card-mini-title">{alert.title}</span>
                  <span className="alert-card-mini-pool">{alert.pool} · {alert.vessel}</span>
                </div>
                <ChevronRight size={16} />
              </div>
            ))}
          </div>
        )}

        {mockPools.map(pool => (
          <div key={pool.id} className="card pool-card" onClick={() => navigate(`/pool/${pool.id}`)}>
            <div className="pool-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3>{pool.name}</h3>
                {pool.hasIoT && <span className="iot-badge"><Wifi size={10} /> IoT</span>}
              </div>
              <p>{pool.address}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Actualizado hace {pool.lastUpdate}
              </p>
            </div>
            <div className="pool-status">
              <span className={`status-badge ${pool.status}`}>
                {pool.status === 'ok' ? 'OK' : 'Alerta'}
              </span>
              <ChevronRight size={18} color="#94A3B8" />
            </div>
          </div>
        ))}
      </div>
      <BottomNav current="/dashboard" />
      <button className="btn-fab" onClick={() => navigate('/entry')}>+</button>
    </div>
  )
}

function PoolDetail() {
  const navigate = useNavigate()
  const [selectedVessel, setSelectedVessel] = useState(mockVessels[0])
  const pool = mockPools[0]

  const getStatusColor = (param) => {
    if (param.status === 'ok') return 'var(--success)'
    if (param.status === 'warning') return 'var(--warning)'
    return 'var(--danger)'
  }

  return (
    <div className="fade-in">
      <div className="pool-header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="icon-btn" onClick={() => navigate('/sensors')}>
              <Cpu size={16} />
            </button>
            <button className="icon-btn" onClick={() => navigate('/details')}>
              <Info size={16} />
            </button>
          </div>
        </div>
        <h2 style={{ marginTop: '12px' }}>{pool.name}</h2>
        <div className="pool-meta">
          <span><MapPin size={12} /> {pool.address}</span>
          <span><Droplets size={12} /> {pool.poolData.volumen / 1000}m³</span>
        </div>
      </div>

      <div className="content">
        <div className="iot-status-bar">
          <div className="iot-status-item">
            <Wifi size={14} />
            <span>IoT Conectado</span>
          </div>
          <div className="iot-status-item">
            <Clock size={14} />
            <span>Última lectura: 5 min</span>
          </div>
        </div>

        <div className="vessel-tabs">
          {mockVessels.map(vessel => (
            <button 
              key={vessel.id} 
              className={`vessel-tab ${selectedVessel.id === vessel.id ? 'active' : ''}`}
              onClick={() => setSelectedVessel(vessel)}
            >
              {vessel.name}
            </button>
          ))}
        </div>

        <div className="param-grid">
          {mockParams.map(param => (
            <div key={param.id} className={`param-item ${param.status}`}>
              <div className="value">{param.value}</div>
              <div className="label">{param.label} {param.unit}</div>
              <div className="origin-badge" data-origin={param.origin}>
                {param.origin === 'iot' ? <Wifi size={8} /> : '📱'}
              </div>
            </div>
          ))}
        </div>

        <div className="quick-actions">
          <button className="action-btn primary" onClick={() => navigate('/entry')}>
            <Droplets size={14} /> Nueva Medida
          </button>
          <button className="action-btn" onClick={() => navigate('/history')}>
            <Activity size={14} /> Gráficos
          </button>
        </div>

        <div className="section-title">Parámetros Detallados</div>
        
        {mockParams.filter(p => p.status !== 'ok').map(param => (
          <div key={param.id} className="alert-banner" style={param.status === 'danger' ? { background: '#FEE2E2', borderColor: '#FECACA' } : {}}>
            <AlertTriangle size={16} style={{ color: param.status === 'danger' ? '#DC2626' : '#D97706' }} />
            <span className="text" style={{ color: param.status === 'danger' ? '#991B1B' : '#92400E' }}>
              <strong>{param.label}</strong> fuera de rango: {param.value} {param.unit} (máx {param.max})
            </span>
          </div>
        ))}

        {mockParams.map(param => (
          <div key={param.id} className="card param-detail-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className={`param-icon-lg ${param.status}`}>
                  {param.id === 'ph' && <FlaskConical size={20} />}
                  {param.id === 'temp' && <Thermometer size={20} />}
                  {param.id === 'cloro' && <Wind size={20} />}
                  {param.id === 'co2' && <Activity size={20} />}
                  {param.id === 'alcalinidad' && <Activity size={20} />}
                  {param.id === 'turby' && <Droplets size={20} />}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{param.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Rango: {param.min} - {param.max} {param.unit}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: getStatusColor(param) }}>
                  {param.value} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>{param.unit}</span>
                </div>
                <span className={`status-badge ${param.status}`}>{param.status.toUpperCase()}</span>
              </div>
            </div>
            <div className="param-origin-row">
              <span className={`origin-tag ${param.origin}`}>
                {param.origin === 'iot' ? <><Wifi size={10} /> IoT</> : <><span>📱</span> Manual</>}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {param.origin === 'iot' ? 'Recibido automáticamente' : 'Introducido por usuario'}
              </span>
            </div>
          </div>
        ))}

        <p className="last-update">
          <Clock size={12} /> Última actualización: hace 5 min · Dato IoT en tiempo real
        </p>
      </div>
      <BottomNav current="/pool" />
    </div>
  )
}

function History() {
  const navigate = useNavigate()
  const [range, setRange] = useState('7d')

  const renderChart = (paramId, data) => {
    const config = paramConfig[paramId]
    const lastValue = data[data.length-1]?.value
    
    const getStatus = () => {
      if (paramId === 'turby') {
        if (lastValue > config.max) return 'danger'
        if (lastValue > config.warningMax) return 'warning'
      }
      if (lastValue < config.min || lastValue > config.max) return 'danger'
      if (lastValue < config.warningMin || lastValue > config.warningMax) return 'warning'
      return 'ok'
    }

    return (
      <div className="history-section">
        <div className="history-card">
          <div className="history-header">
            <div className="history-title">
              <span style={{ color: config.color, fontWeight: 700 }}>{config.label}</span>
              <span className={`history-badge ${getStatus()}`}>
                {getStatus() === 'ok' ? 'Normal' : getStatus() === 'warning' ? 'Atención' : 'Alerta'}
              </span>
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: config.color }}>
              {lastValue} {paramId === 'ph' ? '' : paramId === 'temp' ? '°C' : paramId === 'turby' ? 'NTU' : 'mg/L'}
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={160}>
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id={`gradient-${paramId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} domain={['dataMin - 0.5', 'dataMax + 0.5']} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                labelStyle={{ color: '#64748B', fontSize: '12px' }}
              />
              <ReferenceArea y1={config.min} y2={config.max} fill="#10B981" fillOpacity={0.1} />
              <ReferenceArea y1={config.warningMin} y2={config.warningMax} fill="#10B981" fillOpacity={0.2} />
              <Area type="monotone" dataKey="value" stroke={config.color} strokeWidth={2} fill={`url(#gradient-${paramId})`} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
          
          <div className="chart-legend">
            <span className="legend-item optimal">✓ Zona óptima ({config.warningMin}-{config.warningMax})</span>
            <span className="legend-item warning">⚠ Límite ({config.min}-{config.max})</span>
          </div>
          
          <div className="stats-row">
            <div className="stat-mini">
              <div className="value">{Math.min(...data.map(d => d.value)).toFixed(1)}</div>
              <div className="label">Mín</div>
            </div>
            <div className="stat-mini">
              <div className="value" style={{ color: config.color }}>{(data.reduce((a,b) => a + b.value, 0) / data.length).toFixed(1)}</div>
              <div className="label">Media</div>
            </div>
            <div className="stat-mini">
              <div className="value">{Math.max(...data.map(d => d.value)).toFixed(1)}</div>
              <div className="label">Máx</div>
            </div>
            <div className="stat-mini">
              <div className="value">{config.optimal}</div>
              <div className="label">Óptimo</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h1>Histórico</h1>
          <button className="back-btn" style={{ background: 'rgba(255,255,255,0.2)' }}>
            📄
          </button>
        </div>
      </div>
      
      <div className="content">
        <div className="range-selector">
          <button className={`range-btn ${range === '7d' ? 'active' : ''}`} onClick={() => setRange('7d')}>7 días</button>
          <button className={`range-btn ${range === '30d' ? 'active' : ''}`} onClick={() => setRange('30d')}>30 días</button>
          <button className={`range-btn ${range === '90d' ? 'active' : ''}`} onClick={() => setRange('90d')}>90 días</button>
          <button className={`range-btn ${range === '1y' ? 'active' : ''}`} onClick={() => setRange('1y')}>1 año</button>
        </div>

        <div className="section-title" style={{ marginTop: 0 }}>
          <Wifi size={12} /> Piscina Principal · Vaso Principal
        </div>

        {renderChart('ph', mockHistory.ph)}
        {renderChart('temp', mockHistory.temp)}
        {renderChart('cloro', mockHistory.cloro)}
        {renderChart('turby', mockHistory.turby)}

        <button className="btn btn-primary btn-full" style={{ marginTop: '8px' }}>
          📄 Exportar Informe PDF
        </button>
      </div>
      <BottomNav current="/history" />
    </div>
  )
}

function SensorsPage() {
  const navigate = useNavigate()

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h1>Sensores IoT</h1>
          <button className="back-btn" style={{ background: 'rgba(255,255,255,0.2)' }}>+</button>
        </div>
      </div>
      
      <div className="content">
        <div className="section-title" style={{ marginTop: 0 }}>
          <Cpu size={12} /> Dispositivos Conectados
        </div>

        {mockSensors.map(sensor => (
          <div key={sensor.id} className="card sensor-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className={`sensor-icon ${sensor.estado}`}>
                  <Cpu size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{sensor.modelo}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sensor.id}</div>
                </div>
              </div>
              <span className={`status-badge ${sensor.estado}`}>
                {sensor.estado === 'online' ? <><Wifi size={10} /> Online</> : <><WifiOff size={10} /> Offline</>}
              </span>
            </div>
            
            <div className="sensor-details">
              <div className="sensor-detail-item">
                <span className="label">Tipo</span>
                <span className="value">{sensor.tipo}</span>
              </div>
              <div className="sensor-detail-item">
                <span className="label">Vaso</span>
                <span className="value">{sensor.vaso}</span>
              </div>
              <div className="sensor-detail-item">
                <span className="label">Último contacto</span>
                <span className="value">{sensor.ultimoContacto}</span>
              </div>
              <div className="sensor-detail-item">
                <span className="label">Batería</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Battery size={14} />
                  <span className={`value ${sensor.bateria < 30 ? 'low-battery' : ''}`}>{sensor.bateria}%</span>
                </div>
              </div>
            </div>
            
            <div className="sensor-actions">
              <button className="sensor-action-btn">Ver datos</button>
              <button className="sensor-action-btn">Configurar</button>
            </div>
          </div>
        ))}

        <div className="info-card">
          <Info size={16} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>¿Necesitas añadir un sensor?</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Configura un nuevo dispositivo IoT para comenzar a recibir datos automáticos de tu piscina.
            </div>
          </div>
        </div>
      </div>
      <BottomNav current="/sensors" />
    </div>
  )
}

function PoolDetails() {
  const navigate = useNavigate()
  const pool = mockPools[0]

  const DetailRow = ({ label, value }) => (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  )

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h1>Detalles Técnicos</h1>
          <button className="back-btn" style={{ background: 'rgba(255,255,255,0.2)' }}>✏️</button>
        </div>
      </div>
      
      <div className="content">
        <div className="section-title" style={{ marginTop: 0 }}>
          <FileText size={12} /> Datos RD 742/2013 - SILOÉ
        </div>

        <div className="card">
          <div className="detail-header">
            <Droplets size={24} />
            <div>
              <div style={{ fontWeight: 600 }}>{pool.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{pool.address}</div>
            </div>
          </div>
        </div>

        <div className="section-title">Identificación</div>
        <div className="card detail-card">
          <DetailRow label="Titular" value={pool.poolData.titular} />
          <DetailRow label="N.º Registro" value={pool.poolData.nRegistro} />
          <DetailRow label="Fecha de Alta" value={pool.poolData.fechaAlta} />
          <DetailRow label="Tipo de Vaso" value={pool.poolData.tipoVaso} />
        </div>

        <div className="section-title">Características Físicas</div>
        <div className="card detail-card">
          <DetailRow label="Volumen" value={`${pool.poolData.volumen.toLocaleString()} L (${pool.poolData.volumen/1000} m³)`} />
          <DetailRow label="Superficie" value={`${pool.poolData.superficie} m²`} />
          <DetailRow label="Profundidad Máxima" value={`${pool.poolData.profundidadMax} m`} />
          <DetailRow label="Profundidad Mínima" value={`${pool.poolData.profundidadMin} m`} />
          <DetailRow label="Caudal" value={`${pool.poolData.caudal.toLocaleString()} L/h`} />
        </div>

        <div className="section-title">Sistema de Tratamiento</div>
        <div className="card detail-card">
          <DetailRow label="Sistema" value={pool.poolData.sistemaTratamiento} />
        </div>

        <div className="section-title">Documentación</div>
        <div className="card">
          <button className="doc-btn">
            <FileText size={16} />
            <span>Ver protocolo de autocontrol</span>
            <ChevronRight size={16} />
          </button>
          <button className="doc-btn">
            <FileText size={16} />
            <span>Descargar registro anual</span>
            <ChevronRight size={16} />
          </button>
          <button className="doc-btn">
            <FileText size={16} />
            <span>Histórico de inspecciones</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <p className="last-update">
          <Info size={12} /> Estos datos son inmutables según RD 742/2013
        </p>
      </div>
      <BottomNav current="/details" />
    </div>
  )
}

function ManualEntry() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    pool: '1', vessel: '1', ph: '', temp: '', cloro: '', co2: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    alert('Datos guardados correctamente')
    navigate('/dashboard')
  }

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
          <h1>Nueva Medición</h1>
          <div></div>
        </div>
      </div>
      
      <div className="content">
        <div className="card origin-toggle-card">
          <div className="origin-toggle">
            <button className="origin-toggle-btn active">📱 Manual</button>
            <button className="origin-toggle-btn">🤖 Desde IoT</button>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            Introduce los valores medidos manualmente con tus instrumentos de análisis.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Piscina</label>
            <select className="form-input" value={formData.pool} onChange={(e) => setFormData({...formData, pool: e.target.value})}>
              <option value="1">Piscina Principal</option>
              <option value="2">Spa & Jacuzzi</option>
              <option value="3">Piscina Infantil</option>
            </select>
          </div>

          <div className="form-group">
            <label>Vaso</label>
            <select className="form-input" value={formData.vessel} onChange={(e) => setFormData({...formData, vessel: e.target.value})}>
              <option value="1">Vaso Principal</option>
              <option value="2">Vaso Pequeño</option>
              <option value="3">Jacuzzi</option>
            </select>
          </div>

          <div className="section-title">Parámetros</div>

          <div className="param-grid" style={{ marginBottom: '12px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.75rem' }}>pH</label>
              <input type="number" step="0.1" className="form-input" placeholder="7.2" style={{ padding: '10px', textAlign: 'center' }} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.75rem' }}>Temp (°C)</label>
              <input type="number" step="0.1" className="form-input" placeholder="26" style={{ padding: '10px', textAlign: 'center' }} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.75rem' }}>Cloro</label>
              <input type="number" step="0.1" className="form-input" placeholder="1.2" style={{ padding: '10px', textAlign: 'center' }} />
            </div>
          </div>

          <div className="form-group">
            <label>Turbidez (NTU)</label>
            <input type="number" className="form-input" placeholder="0.5" />
          </div>

          <div className="form-group">
            <label>CO2 (mg/L)</label>
            <input type="number" className="form-input" placeholder="25" />
          </div>

          <div className="form-group">
            <label>Fecha y Hora</label>
            <input type="datetime-local" className="form-input" defaultValue={new Date().toISOString().slice(0, 16)} />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Guardar Medición
          </button>
        </form>
      </div>
    </div>
  )
}

function SettingsPage() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
          <h1>Configuración</h1>
          <div></div>
        </div>
      </div>
      
      <div className="content">
        <div className="section-title" style={{ marginTop: 0 }}>Cuenta</div>
        <div className="settings-item">
          <div>
            <div style={{ fontWeight: 600 }}>Juan Pérez</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>juan@piscinas.es</div>
          </div>
          <span style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>Editar</span>
        </div>

        <div className="section-title">Notificaciones</div>
        <div className="settings-item">
          <label>Alertas de parámetros</label>
          <div className={`toggle ${notifications ? 'active' : ''}`} onClick={() => setNotifications(!notifications)}></div>
        </div>
        <div className="settings-item">
          <label>Alertas IoT (sensor offline)</label>
          <div className="toggle active"></div>
        </div>
        <div className="settings-item">
          <label>Recordatorios diarios</label>
          <div className="toggle active"></div>
        </div>

        <div className="section-title">Apariencia</div>
        <div className="settings-item">
          <label>Modo Oscuro</label>
          <div className={`toggle ${darkMode ? 'active' : ''}`} onClick={() => setDarkMode(!darkMode)}></div>
        </div>

        <div className="section-title">Acerca de</div>
        <div className="settings-item">
          <label>Versión de la App</label>
          <span style={{ color: 'var(--text-muted)' }}>1.0.0</span>
        </div>
        <div className="settings-item">
          <label>Normativa aplicable</label>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>RD 742/2013</span>
        </div>

        <button className="btn btn-full" style={{ marginTop: '24px', background: '#FEE2E2', color: '#DC2626' }}>
          Cerrar Sesión
        </button>
      </div>
      <BottomNav current="/settings" />
    </div>
  )
}

function NotificationsPage() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(mockNotifications)
  const [filter, setFilter] = useState('all')

  const unreadCount = notifications.filter(n => !n.read).length

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : filter === 'unread' 
      ? notifications.filter(n => !n.read)
      : notifications.filter(n => n.type === filter)

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const deleteNotification = (id, e) => {
    e.stopPropagation()
    setNotifications(notifications.filter(n => n.id !== id))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })))
  }

  const getIcon = (type) => {
    switch(type) {
      case 'danger': return <AlertTriangle size={20} />
      case 'warning': return <AlertTriangle size={20} />
      case 'success': return <CheckCircle size={20} />
      default: return <Info size={20} />
    }
  }

  const getTypeLabel = (type) => {
    switch(type) {
      case 'danger': return 'Critica'
      case 'warning': return 'Aviso'
      case 'success': return 'OK'
      default: return 'Info'
    }
  }

  return (
    <div className="fade-in">
      <div className="header">
        <div className="header-row">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>←</button>
          <h1>Notificaciones</h1>
          {unreadCount > 0 && (
            <button className="back-btn" onClick={markAllAsRead} style={{ background: 'rgba(255,255,255,0.2)', fontSize: '0.7rem', width: 'auto', padding: '0 10px' }}>
              <Check size={14} /> Todo leído
            </button>
          )}
        </div>
      </div>
      
      <div className="content">
        <div className="notification-filters">
          <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
            Todas
          </button>
          <button className={`filter-btn ${filter === 'unread' ? 'active' : ''}`} onClick={() => setFilter('unread')}>
            No leídas {unreadCount > 0 && <span className="filter-badge">{unreadCount}</span>}
          </button>
          <button className={`filter-btn ${filter === 'danger' ? 'active' : ''}`} onClick={() => setFilter('danger')}>
            Críticas
          </button>
          <button className={`filter-btn ${filter === 'warning' ? 'active' : ''}`} onClick={() => setFilter('warning')}>
            Avisos
          </button>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
            <p>No hay notificaciones</p>
          </div>
        ) : (
          filteredNotifications.map(notif => (
            <div key={notif.id} className={`notification-card ${notif.type} ${notif.read ? 'read' : ''}`} onClick={() => markAsRead(notif.id)}>
              <div className="notification-icon">
                {getIcon(notif.type)}
              </div>
              <div className="notification-content">
                <div className="notification-header">
                  <span className="notification-title">{notif.title}</span>
                  <span className="notification-time">{notif.time}</span>
                </div>
                <p className="notification-message">{notif.message}</p>
                <div className="notification-meta">
                  <span className="notification-pool"><Droplets size={12} /> {notif.pool}</span>
                  <span className="notification-vessel"><MapPin size={12} /> {notif.vessel}</span>
                </div>
              </div>
              <button className="notification-delete" onClick={(e) => deleteNotification(notif.id, e)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
      <BottomNav current="/notifications" />
    </div>
  )
}

function BottomNav({ current }) {
  const navigate = useNavigate()
  const unreadCount = mockNotifications.filter(n => !n.read).length
  
  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Inicio' },
    { path: '/pool/1', icon: Droplets, label: 'Piscina' },
    { path: '/history', icon: Activity, label: 'Gráficos' },
    { path: '/notifications', icon: Bell, label: 'Alarmas', badge: unreadCount },
    { path: '/settings', icon: Settings, label: 'Ajustes' },
  ]

  return (
    <nav className="bottom-nav">
      {navItems.map(item => (
        <button 
          key={item.path} 
          className={`nav-item ${current === item.path || current === item.path.split('/')[1] ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <div style={{ position: 'relative' }}>
            <item.icon size={22} />
            {item.badge > 0 && current !== item.path && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </div>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

function App() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registrado:', registration);
          
          Notification.requestPermission().then((permission) => {
            if (permission === 'granted') {
              console.log('Notificaciones permitidas');
            }
          });
        })
        .catch((error) => {
          console.log('Error en Service Worker:', error);
        });
    }
  }, [])

  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pool/:id" element={<PoolDetail />} />
          <Route path="/history" element={<History />} />
          <Route path="/sensors" element={<SensorsPage />} />
          <Route path="/details" element={<PoolDetails />} />
          <Route path="/entry" element={<ManualEntry />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
