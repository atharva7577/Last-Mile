import { useState, useEffect } from 'react'
import axios from 'axios'
import MeshNetwork from './MeshNetwork'
import './App.css'

function App() {
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState([])
  const [currentTime, setCurrentTime] = useState(new Date())

  // Live Clock Update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Format time for display
  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const formatDate = () => {
    return currentTime.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Get icon for routing channel
  const getChannelIcon = (decision) => {
    if (decision.includes('Bluetooth') || decision.includes('Mesh')) return '📡'
    if (decision.includes('WhatsApp')) return '📱'
    if (decision.includes('SMS')) return '📲'
    if (decision.includes('Voice')) return '📞'
    if (decision.includes('SIREN')) return '🚨'
    return '📶'
  }

  const triggerAlert = async () => {
    setLoading(true)
    setLogs([])

    try {
      const response = await axios.get('http://localhost:3000/api/simulate-alert')

      if (response.data && response.data.logs) {
        setLogs(response.data.logs)
      }
    } catch (error) {
      console.error('Error triggering alert:', error)
      setLogs([{
        citizenName: 'SYSTEM ERROR',
        profile: 'Connection Failed',
        decision: 'Unable to connect to backend server',
        message: error.message,
        status: 'ERROR'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="command-center">
      {/* Header */}
      <header className="command-header">
        <div className="header-top">
          <div className="logo-section">
            <div className="logo-icon">⚠️</div>
            <div className="header-text">
              <h1 className="main-title">MAHARASHTRA DISASTER RESPONSE GRID</h1>
              <p className="subtitle">NATIONAL DISASTER MANAGEMENT AUTHORITY</p>
            </div>
          </div>
          <div className="time-section">
            <div className="live-indicator">
              <span className="live-dot"></span>
              LIVE
            </div>
            <div className="clock">
              <div className="time">{formatTime()}</div>
              <div className="date">{formatDate()}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Control Panel */}
      <div className="main-panel">
        <div className="control-section">
          <button
            className={`alert-trigger ${loading ? 'loading' : ''}`}
            onClick={triggerAlert}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                COMPUTING ROUTING PATHS...
              </>
            ) : (
              <>
                <span className="danger-icon">⚠️</span>
                TRIGGER RED ALERT
                <span className="danger-icon">⚠️</span>
              </>
            )}
          </button>

          {/* Mesh Network Visualization */}
          <div className="mesh-container">
            <MeshNetwork showAnimation={logs.length > 0} />
          </div>
        </div>

        {/* Live Feed Terminal */}
        <div className="live-feed">
          <div className="feed-header">
            <span className="terminal-icon">▶</span>
            <span className="feed-title">LIVE FEED - ROUTING DECISIONS</span>
            <span className="log-count">{logs.length} EVENTS</span>
          </div>
          <div className="feed-content">
            {logs.length === 0 ? (
              <div className="feed-placeholder">
                <div className="placeholder-line">[ SYSTEM READY ]</div>
                <div className="placeholder-line">[ AWAITING ALERT TRIGGER ]</div>
                <div className="placeholder-line">[ ALL CHANNELS NOMINAL ]</div>
              </div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="log-entry" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="log-header">
                    <span className="log-icon">{getChannelIcon(log.decision)}</span>
                    <span className="log-citizen">{log.citizenName}</span>
                    <span className="log-profile">[ {log.profile} ]</span>
                  </div>
                  <div className="log-decision">→ {log.decision}</div>
                  <div className="log-message">{log.message}</div>
                  <div className="log-status">
                    <span className={`status-badge ${log.priority === 'CRITICAL' ? 'critical' : ''}`}>
                      {log.status}
                    </span>
                    {log.priority && (
                      <span className="priority-badge">{log.priority}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
