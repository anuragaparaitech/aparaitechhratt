import React, { useState, useEffect } from 'react'
import { attendanceAPI, holidayAPI, faceAPI, reportsAPI } from '../services/api'
import { emitSyncEvent, SYNC_EVENTS, useAutoRefresh } from '../utils/realtimeSync'
import { API_URL } from '../services/api'
import ChangePwdModal from './ChangePwdModal'
import ChangePinModal from './ChangePinModal'
import FaceVerificationModal from './FaceVerificationModal'
import EmployeeProfileModal from './EmployeeProfileModal'
import DailyReportModal from './DailyReportModal'
import ConversionDataFillModal from './ConversionDataFillModal'
import { SHIFTS, GEOFENCE } from '../utils/shiftsAndGeo'

function EmployeePanel({ currentUser, setCurrentUser, showToast, onNavigate }) {
  const [history, setHistory] = useState([])
  const [todayRecord, setTodayRecord] = useState(null)
  const [activeSession, setActiveSession] = useState(null)
  const [isPwdOpen, setIsPwdOpen] = useState(false)
  const [isPinOpen, setIsPinOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [holidays, setHolidays] = useState([])
  const [dailyModalOpen, setDailyModalOpen] = useState(false)
  const [addConversionOpen, setAddConversionOpen] = useState(false)
  const [checkoutReportPrompt, setCheckoutReportPrompt] = useState(false)
  const [checkoutSlotPrompt, setCheckoutSlotPrompt] = useState(null)

  // ── Face Verification States ─────────────────────────────────────────────────
  const [faceVerifyOpen, setFaceVerifyOpen] = useState(false)
  const [faceVerifyMode, setFaceVerifyMode] = useState('checkin') // 'checkin' | 'checkout'
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [profileTab, setProfileTab] = useState('details')
  const [enrolledFaceUrl, setEnrolledFaceUrl] = useState(null)

  const isDev = true
  const isBda = true
  const [dailyModalType, setDailyModalType] = useState('unified')
  const [selectedShift] = useState('shift_1')

  const getTodayStr = () => {
    try {
      return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
    } catch {
      return new Date().toISOString().split('T')[0]
    }
  }

  const todayStr = getTodayStr()
  const todayRecords = history.filter(r => r.date === todayStr)
  const currentShiftRecord = todayRecords[0] || null

  const getCurrentTimeStr = () => {
    const n = new Date()
    return `${n.getHours().toString().padStart(2, '0')}:${n.getMinutes().toString().padStart(2, '0')}`
  }

  const fetchEmployeeData = async (isSilent = false) => {
    try {
      const today = getTodayStr()
      const data = await attendanceAPI.getAll({ email: currentUser.email })
      const holsData = await holidayAPI.getAll({ email: currentUser.email })
      
      const records = Array.isArray(data) ? data : (data.data || data.records || [])
      setHistory(records)
      setHolidays(holsData.holidays || [])
      
      // Find today's check-in record
      const todayRec = records.find(r => r.date === today)
      setTodayRecord(todayRec || null)

      // Find if there is an active session (case-insensitive email match)
      const sessions = Array.isArray(data) ? [] : (data.liveSessions || [])
      const myLower = (currentUser.email || '').toLowerCase()
      const userSession = sessions.find(s => (s.employeeEmail || '').toLowerCase() === myLower && (!s.date || s.date === today))
      setActiveSession(userSession || null)
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.message || err.message || 'Failed to fetch attendance data'
      if (!isSilent) showToast(`❌ ${errorMsg}`, '#dc2626')
    }
  }

  useEffect(() => {
    fetchEmployeeData(false)
    // Fetch enrolled face status
    faceAPI.get(currentUser.email).then(d => {
      if (d.success && d.enrolled) setEnrolledFaceUrl(d.faceImageUrl)
    }).catch(() => {})
  }, [currentUser.email])

  // Auto-refresh employee data every 15 seconds, on tab focus, and on attendance events
  useAutoRefresh(() => {
    fetchEmployeeData(true)
  }, {
    intervalMs: 15000,
    eventTypes: [SYNC_EVENTS.ATTENDANCE_UPDATED],
    onFocus: true,
    enabled: true
  })

  // ── Triggered by FaceVerificationModal after successful verification ──────────
  const handleVerifiedCheckIn = async (capturedImageDataUrl, faceScore, coords, biometricsMeta = {}) => {
    setFaceVerifyOpen(false)
    setLoading(true)
    try {
      const time = getCurrentTimeStr()
      const today = getTodayStr()
      const checkInRes = await attendanceAPI.checkIn(currentUser.email, time, coords, selectedShift)
      
      const [chH, chM] = time.split(':').map(Number)
      const curMins = (chH || 0) * 60 + (chM || 0)
      const isLateUnified = curMins > (10 * 60 + 15) // 10:15 AM cutoff

      if (checkInRes?.isLateCheckIn || isLateUnified) {
        showToast(`⚠️ Checked in at ${time} (After 10:15 AM cutoff — marked as Half Day)`, '#d97706')
      } else {
        showToast(`✅ Checked in at ${time}`, '#22c55e')
      }
      emitSyncEvent(SYNC_EVENTS.ATTENDANCE_UPDATED, { employeeEmail: currentUser.email, type: 'checkin' })
      // Save photo + verification result asynchronously (non-blocking)
      if (capturedImageDataUrl) {
        faceAPI.saveAttendancePhoto(
          currentUser.email, today, 'checkin',
          capturedImageDataUrl, faceScore !== null, faceScore,
          {
            faceAlgorithm: biometricsMeta.faceAlgorithm || 'arcface-512d',
            cosineSimilarity: biometricsMeta.cosineSimilarity,
            antiSpoofPassed: biometricsMeta.antiSpoofPassed,
            livenessScore: biometricsMeta.livenessScore
          }
        ).catch(e => console.warn('[FacePhoto] Save error:', e.message))

        // Auto-upgrade to 512D ArcFace descriptor if available
        if (biometricsMeta.faceDescriptor512 && biometricsMeta.faceDescriptor512.length === 512) {
          faceAPI.enroll(
            currentUser.email,
            capturedImageDataUrl,
            'Auto-Upgrade (ArcFace 512D)',
            biometricsMeta.faceDescriptor512,
            {
              faceEmbeddingModel: 'arcface-512d',
              livenessVerified: biometricsMeta.antiSpoofPassed,
              livenessScore: biometricsMeta.livenessScore
            }
          ).catch(e => console.warn('[FaceUpgrade] Non-blocking upgrade error:', e.message))
        }
      }
      fetchEmployeeData()
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.message || 'Failed to check in'
      showToast(`❌ ${errorMsg}`, '#dc2626')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifiedCheckOut = async (capturedImageDataUrl, faceScore, coords, biometricsMeta = {}) => {
    setFaceVerifyOpen(false)
    setLoading(true)
    try {
      const time = getCurrentTimeStr()
      const today = new Date().toISOString().split('T')[0]
      await attendanceAPI.checkOut(currentUser.email, time, coords)
      showToast(`✅ Checked out at ${time}`, '#22c55e')
      emitSyncEvent(SYNC_EVENTS.ATTENDANCE_UPDATED, { employeeEmail: currentUser.email, type: 'checkout' })
      // Save photo + verification result asynchronously (non-blocking)
      if (capturedImageDataUrl) {
        faceAPI.saveAttendancePhoto(
          currentUser.email, today, 'checkout',
          capturedImageDataUrl, faceScore !== null, faceScore,
          {
            faceAlgorithm: biometricsMeta.faceAlgorithm || 'arcface-512d',
            cosineSimilarity: biometricsMeta.cosineSimilarity,
            antiSpoofPassed: biometricsMeta.antiSpoofPassed,
            livenessScore: biometricsMeta.livenessScore
          }
        ).catch(e => console.warn('[FacePhoto] Save error:', e.message))

        // Auto-upgrade to 512D ArcFace descriptor if available
        if (biometricsMeta.faceDescriptor512 && biometricsMeta.faceDescriptor512.length === 512) {
          faceAPI.enroll(
            currentUser.email,
            capturedImageDataUrl,
            'Auto-Upgrade (ArcFace 512D)',
            biometricsMeta.faceDescriptor512,
            {
              faceEmbeddingModel: 'arcface-512d',
              livenessVerified: biometricsMeta.antiSpoofPassed,
              livenessScore: biometricsMeta.livenessScore
            }
          ).catch(e => console.warn('[FaceUpgrade] Non-blocking upgrade error:', e.message))
        }
      }
      fetchEmployeeData()
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.message || 'Failed to check out'
      showToast(`❌ ${errorMsg}`, '#dc2626')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = () => {
    setFaceVerifyMode('checkin')
    setFaceVerifyOpen(true)
  }

  const handleCheckOut = async () => {
    try {
      const res = await reportsAPI.getTodayStatus()
      if (!res?.submitted) {
        setCheckoutSlotPrompt(res)
        setCheckoutReportPrompt(true)
        return
      }
    } catch (err) {
      console.warn('Could not verify daily report status:', err.message)
    }
    setFaceVerifyMode('checkout')
    setFaceVerifyOpen(true)
  }

  // Calculate Stats
  const totalDays = history.length
  const fullDays = history.filter(r => r.status === 'full-day').length
  const halfDays = history.filter(r => r.status === 'half-day').length
  const quarterDays = history.filter(r => r.status === 'quarter-day').length
  
  // Calculate attendance score percentage: Full=100%, Half=50%, Quarter=25%
  const attendanceScore = totalDays 
    ? Math.round(((fullDays * 1 + halfDays * 0.5 + quarterDays * 0.25) / totalDays) * 100) 
    : 0

  return (
    <div id="employeePanel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* ── Executive Employee Header Banner ─────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #07101e 0%, #0b192c 50%, #0d9488 100%)',
        borderRadius: '20px',
        padding: '1.25rem 1.75rem',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        boxShadow: '0 12px 28px -6px rgba(7, 16, 30, 0.45)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle Background Glow */}
        <div style={{
          position: 'absolute',
          right: '0',
          top: '0',
          bottom: '0',
          width: '40%',
          opacity: 0.15,
          pointerEvents: 'none',
          backgroundImage: 'radial-gradient(circle at right, #38bdf8 0%, transparent 70%)'
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #f1f5f9 60%, #cbd5e1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
            border: '2px solid rgba(255, 255, 255, 0.5)',
            flexShrink: 0,
            padding: '4px'
          }}>
            <img
              src="/aparaitech-logo.png"
              alt="Aparaitech Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '1.3rem',
                fontWeight: '900',
                letterSpacing: '0.03em',
                background: 'linear-gradient(135deg, #ffffff 40%, #5eead4 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Welcome, {currentUser.name || 'Associate'}
              </span>
              <span style={{
                background: 'rgba(56, 189, 248, 0.2)',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                borderRadius: '6px',
                padding: '2px 8px',
                fontSize: '0.68rem',
                fontWeight: '800',
                color: '#7dd3fc',
                letterSpacing: '0.04em'
              }}>
                {currentUser.department || 'BDA'} • {currentUser.empId || 'EMP'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: '500', marginTop: '3px' }}>
              APARAITECH SOFTWARE COMPANY • GEOFENCE: 18.596077, 73.718054 (200m)
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 1, flexWrap: 'wrap' }}>
          {/* Profile & Credentials Controls */}
          <button
            onClick={() => {
              setProfileTab('details')
              setIsProfileOpen(true)
            }}
            style={{
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '0.8rem',
              fontWeight: '800',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)'
            }}
          >
            <i className="fas fa-user-circle"></i>
            My Profile
          </button>

          <button
            onClick={() => setIsPinOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '0.8rem',
              fontWeight: '800',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)'
            }}
          >
            <i className="fas fa-th"></i>
            Edit PIN
          </button>

          <button
            onClick={() => setIsPwdOpen(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '12px',
              padding: '9px 12px',
              fontSize: '0.8rem',
              fontWeight: '700',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className="fas fa-key"></i>
            Password
          </button>

          <button
            onClick={() => {
              setDailyModalType('unified')
              setDailyModalOpen(true)
            }}
            style={{
              background: 'linear-gradient(135deg, #0d9488, #059669)',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 14px',
              fontSize: '0.8rem',
              fontWeight: '800',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 14px rgba(13, 148, 136, 0.35)'
            }}
          >
            <i className="fas fa-clipboard-list"></i>
            Daily Report (10–7)
          </button>

          {onNavigate && (
            <button
              onClick={() => onNavigate('leave')}
              style={{
                background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                border: 'none',
                borderRadius: '12px',
                padding: '9px 14px',
                fontSize: '0.8rem',
                fontWeight: '800',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)'
              }}
            >
              <i className="fas fa-calendar-alt"></i>
              Leaves
            </button>
          )}

          {isBda && (
            <button
              onClick={() => setAddConversionOpen(true)}
              style={{
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                border: 'none',
                borderRadius: '12px',
                padding: '9px 14px',
                fontSize: '0.8rem',
                fontWeight: '800',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)'
              }}
            >
              <i className="fas fa-user-plus"></i>
              Log Conversion
            </button>
          )}
        </div>
      </div>

      {/* Today's Attendance Card */}
      <div className="today-card">
        <h3><i className="fas fa-calendar-day" style={{ marginRight: '8px' }}></i> Today's Attendance Summary</h3>
        
        {(() => {
          const activeShiftKey = activeSession?.shift || selectedShift || 'shift_1'
          const userShift = SHIFTS[activeShiftKey] || SHIFTS.shift_1
          return (
            <>
              <div style={{
                background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
                border: '1.5px solid #bfdbfe',
                borderRadius: '14px',
                padding: '12px 16px',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '0.86rem', fontWeight: '800', color: '#0f172a' }}>
                    🚀 BDA + Development Shift Schedule (10:00 AM – 07:00 PM)
                  </span>
                  <span style={{ fontSize: '0.74rem', color: '#dc2626', fontWeight: '800', background: '#fef2f2', padding: '2px 10px', borderRadius: '999px', border: '1px solid #fecaca' }}>
                    ⏰ Max Login Time: 10:15 AM (After = Half Day)
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px' }}>
                  <div style={{ background: '#ffffff', padding: '9px 12px', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#1d4ed8' }}>💻 10:00 AM – 01:00 PM</div>
                    <div style={{ fontSize: '0.74rem', color: '#334155', fontWeight: '600' }}>Software Development Sprint</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '9px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#64748b' }}>🍽️ 01:00 PM – 02:00 PM</div>
                    <div style={{ fontSize: '0.74rem', color: '#475569', fontWeight: '600' }}>Lunch Break</div>
                  </div>
                  <div style={{ background: '#ffffff', padding: '9px 12px', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
                    <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#047857' }}>💼 02:00 PM – 07:00 PM</div>
                    <div style={{ fontSize: '0.74rem', color: '#334155', fontWeight: '600' }}>BDA — ₹6,000 Product Track</div>
                  </div>
                </div>
              </div>

              <div className="today-info" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', margin: '1rem 0' }}>
                <div>
                  <span>📅 Date: </span>
                  <strong>{getTodayStr()}</strong>
                </div>
                <div>
                  <span>⏰ Assigned Shift: </span>
                  <span style={{
                    background: userShift.color,
                    color: '#fff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '6px'
                  }}>
                    {userShift.name} ({userShift.startTime} - {userShift.endTime})
                  </span>
                </div>
                <div>
                  <span>📍 Office Geofence: </span>
                  <a
                    href={GEOFENCE.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#0284c7', textDecoration: 'underline', fontWeight: 600, fontSize: '0.86rem' }}
                  >
                    {GEOFENCE.name} (200m) ↗
                  </a>
                </div>
                <div>
                  <span>🕐 Check-In: </span>
                  <strong>
                    {activeSession 
                      ? `${activeSession.checkInTime} (Active)` 
                      : (currentShiftRecord ? currentShiftRecord.checkIn : '—')}
                  </strong>
                </div>
                <div>
                  <span>🕒 Check-Out: </span>
                  <strong>
                    {currentShiftRecord && currentShiftRecord.checkOut ? currentShiftRecord.checkOut : '—'}
                  </strong>
                </div>
                <div>
                  <span>📊 Status: </span>
                  <strong>
                    {activeSession ? (
                      '🟢 Working'
                    ) : currentShiftRecord && currentShiftRecord.checkOut ? (
                      <span className={`status-badge ${currentShiftRecord.status === 'full-day' ? 'status-full' : (currentShiftRecord.status === 'half-day' ? 'status-half' : 'status-quarter')}`}>
                        {currentShiftRecord.status === 'full-day' ? 'Full Day' : (currentShiftRecord.status === 'half-day' ? 'Half Day' : 'Quarter Day')}
                      </span>
                    ) : (
                      '—'
                    )}
                  </strong>
                </div>
              </div>

              <div className="action-buttons" style={{ margin: '1rem 0 0.5rem', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button 
                  className="btn-checkin" 
                  onClick={handleCheckIn}
                  disabled={loading || activeSession !== null || (currentShiftRecord && currentShiftRecord.checkOut !== '')}
                >
                  <i className="fas fa-sign-in-alt" style={{ marginRight: '6px' }}></i> Check In
                </button>
                
                <button 
                  className="btn-checkout" 
                  onClick={handleCheckOut}
                  disabled={loading || activeSession === null || (currentShiftRecord && currentShiftRecord.checkOut !== '')}
                >
                  <i className="fas fa-sign-out-alt" style={{ marginRight: '6px' }}></i> Check Out
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDailyModalType('unified')
                    setDailyModalOpen(true)
                  }}
                  style={{
                    padding: '12px 18px',
                    borderRadius: '10px',
                    border: '1.5px solid #2563eb',
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    fontWeight: '700',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 2px 4px rgba(37, 99, 235, 0.1)'
                  }}
                  title="Submit your unified BDA + Development daily work report"
                >
                  <i className="fas fa-file-signature"></i> 📝 Daily Work Report (Dev + ₹6k BDA)
                </button>
              </div>

              <div className="rule-card">
                <small>
                  <i className="fas fa-info-circle" style={{ marginRight: '6px' }}></i> 
                  <strong>Shift Rules ({userShift.name}):</strong> Shift hours 10:00 AM to 07:00 PM (10:00 AM–01:00 PM Software Dev | 01:00–02:00 PM Lunch | 02:00 PM–07:00 PM BDA ₹6,000 Product). Full Day requires login by {userShift.lateLoginLimit || '10:15'} AM and completing shift hours. Check-in after {userShift.lateLoginLimit || '10:15'} AM is marked as Half Day. Check-in/out must be verified within {GEOFENCE.allowedRadiusMeters}m of {GEOFENCE.name}.
                </small>
              </div>
            </>
          )
        })()}
      </div>

      {/* History & Stats Card */}
      <div className="section-card">
        <div className="section-header">
          <h2><i className="fas fa-chart-line" style={{ marginRight: '8px' }}></i> My Attendance Stats</h2>
        </div>
        
        <div 
          className="employee-stats-summary" 
          style={{ 
            background: '#f1f5f9', 
            borderRadius: '20px', 
            padding: '1.2rem', 
            marginBottom: '1.8rem', 
            display: 'flex', 
            gap: '2.5rem', 
            flexWrap: 'wrap',
            color: '#1e293b'
          }}
        >
          <div>
            <strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>📊 Total Days</strong>
            <br />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e5a7a' }}>{totalDays}</span>
          </div>
          <div>
            <strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>✅ Full Days</strong>
            <br />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534' }}>{fullDays}</span>
          </div>
          <div>
            <strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>⚠️ Half Days</strong>
            <br />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#9a3412' }}>{halfDays}</span>
          </div>
          <div>
            <strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>🟡 Quarter Days</strong>
            <br />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#854d0e' }}>{quarterDays}</span>
          </div>
          <div>
            <strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>⭐ Attendance Score</strong>
            <br />
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1e5a7a' }}>{attendanceScore}%</span>
          </div>
        </div>

        <h2><i className="fas fa-history" style={{ marginRight: '8px' }}></i> My Attendance History</h2>
        
        <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>SHIFT</th>
                <th>CHECK-IN</th>
                <th>CHECK-OUT</th>
                <th>HOURS</th>
                <th>STATUS</th>
                <th>LOCATION</th>
                <th>SOURCE</th>
                <th>REASON</th>
              </tr>
            </thead>
            <tbody>
              {history.length > 0 ? (
                history.map(rec => {
                  let cls = 'status-pending'
                  let txt = 'Pending'
                  let badgeStyle = undefined

                  if (rec.status === 'full-day') {
                    cls = 'status-full'
                    txt = 'Full Day'
                  } else if (rec.status === 'half-day') {
                    cls = 'status-half'
                    txt = 'Half Day'
                  } else if (rec.status === 'quarter-day') {
                    cls = 'status-quarter'
                    txt = 'Quarter Day'
                  } else if (rec.status === 'holiday') {
                    cls = ''
                    txt = 'Holiday'
                    badgeStyle = { background: '#dbeafe', color: '#1d4ed8', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }
                  } else if (rec.status === 'worked-on-holiday') {
                    cls = ''
                    txt = 'Worked on Holiday'
                    badgeStyle = { background: '#f3e8ff', color: '#7e22ce', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }
                  }
                  
                  const sKey = rec.shift || (currentUser?.department === 'Development' ? 'shift_1' : 'shift_2')
                  const sInfo = SHIFTS[sKey] || SHIFTS.shift_1

                  return (
                    <tr key={rec._id}>
                      <td>{rec.date}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: '#fff',
                          background: sInfo.color
                        }}>
                          {sInfo.name.split(':')[0]}
                        </span>
                      </td>
                      <td>{rec.checkIn}</td>
                      <td>
                        {rec.checkOut || '—'}
                        {rec.logoutType === 'Admin Physical Logout' && (
                          <div style={{ fontSize: '0.68rem', color: '#b45309', fontWeight: 'bold', marginTop: '2px' }}>
                            [Admin Physical Logout]
                          </div>
                        )}
                      </td>
                      <td>{rec.workingHours || '—'}</td>
                      <td><span className={`status-badge ${cls}`} style={badgeStyle}>{txt}</span></td>
                      <td>
                        {rec.locationDistanceMeters !== undefined && rec.locationDistanceMeters !== null ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: rec.locationVerified ? '#166534' : '#dc2626'
                          }}>
                            {rec.locationVerified ? '📍 Office' : '⚠️ Remote'} ({rec.locationDistanceMeters}m)
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>—</span>
                        )}
                      </td>
                      <td>
                        {rec.markedBy === 'Admin' ? (
                          <span style={{ background: '#fef3c7', color: '#d97706', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <i className="fas fa-user-shield"></i> Admin Entry
                          </span>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.82rem' }}>
                            Self Entry
                          </span>
                        )}
                      </td>
                      <td><small style={{ color: '#64748b' }}>{rec.statusReason || '—'}</small></td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: '#64748b' }}>No personal history records found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
          <button 
            id="changePwdBtn" 
            className="g-button" 
            style={{ background: '#475569' }}
            onClick={() => setIsPwdOpen(true)}
          >
            <i className="fas fa-key" style={{ marginRight: '6px' }}></i> Change Password
          </button>
          {enrolledFaceUrl && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '8px', padding: '6px 12px' }}>
              <img
                src={`${API_URL}${enrolledFaceUrl}`}
                alt="Enrolled Face"
                style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #14b8a6' }}
                onError={e => { e.target.style.display = 'none' }}
              />
              <span style={{ fontSize: '0.78rem', color: '#0d9488', fontWeight: 600 }}>Face ID Enrolled ✓</span>
            </div>
          )}
        </div>
      </div>

      {/* Automatic Checkout History */}
      <div className="section-card" style={{ borderLeft: '4px solid #1e3a8a' }}>
        <div className="section-header">
          <h2><i className="fas fa-robot" style={{ color: '#1e3a8a', marginRight: '8px' }}></i> Automatic Checkout History</h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>DATE</th>
                <th>CHECK-IN TIME</th>
                <th>AUTOMATIC CHECKOUT TIME</th>
                <th>CHECKOUT TYPE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {history.filter(rec => rec.statusReason === 'System Auto Checkout').length > 0 ? (
                history
                  .filter(rec => rec.statusReason === 'System Auto Checkout')
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map(rec => (
                    <tr key={rec._id}>
                      <td>{rec.date}</td>
                      <td>{rec.checkIn}</td>
                      <td><span className="status-badge status-checkedin" style={{ background: '#fef3c7', color: '#d97706' }}>🔴 {rec.checkOut}</span></td>
                      <td><span style={{ color: '#1e3a8a', fontWeight: 'bold', fontSize: '0.8rem' }}>System Auto Checkout</span></td>
                      <td><span className="status-badge" style={{ background: '#cbd5e1', color: '#1e293b', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>Auto Checked Out</span></td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>
                    No automatic checkout events recorded for your account.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Holidays Info Section */}
      <div className="section-card">
        <div className="section-header">
          <h2><i className="fas fa-umbrella-beach" style={{ marginRight: '8px' }}></i> Declared Holidays List</h2>
        </div>
        
        {/* Upcoming Holidays List */}
        <h3 style={{ marginTop: '0.5rem', color: '#1e5a7a', fontSize: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center' }}>
          <i className="fas fa-bullhorn" style={{ marginRight: '8px' }}></i> Upcoming Declared Holidays
        </h3>
        <div style={{ display: 'grid', gap: '10px', marginTop: '1rem' }}>
          {holidays.filter(h => h.holidayDate >= getTodayStr()).length > 0 ? (
            holidays
              .filter(h => h.holidayDate >= getTodayStr())
              .sort((a, b) => a.holidayDate.localeCompare(b.holidayDate))
              .map(h => (
                <div key={h._id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <strong style={{ color: '#0f2b3d', fontSize: '0.9rem' }}>{h.holidayName}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{h.description || 'No description provided.'}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className="status-badge status-full" style={{ fontSize: '0.65rem' }}>{h.holidayDate}</span>
                    <span className="status-badge status-quarter" style={{ fontSize: '0.65rem' }}>{h.holidayType}</span>
                    <span className="status-badge status-half" style={{ fontSize: '0.65rem' }}>{h.isPaidHoliday === 'Yes' ? 'Paid' : 'Unpaid'}</span>
                  </div>
                </div>
              ))
          ) : (
            <small style={{ color: '#64748b', fontStyle: 'italic' }}>No upcoming holidays declared.</small>
          )}
        </div>
      </div>

      <ChangePwdModal 
        isOpen={isPwdOpen} 
        onClose={() => setIsPwdOpen(false)} 
        email={currentUser.email} 
        showToast={showToast}
        onPasswordUpdated={(newPassword) => {
          const updatedUser = { ...currentUser, password: newPassword }
          setCurrentUser(updatedUser)
        }}
      />

      {/* Face Verification Modal — wraps check-in / check-out */}
      <FaceVerificationModal
        isOpen={faceVerifyOpen}
        onClose={() => setFaceVerifyOpen(false)}
        onVerified={faceVerifyMode === 'checkin' ? handleVerifiedCheckIn : handleVerifiedCheckOut}
        employeeEmail={currentUser.email}
        mode={faceVerifyMode}
      />

      {/* Employee Profile Modal */}
      <EmployeeProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        employee={currentUser}
        isAdmin={false}
        showToast={showToast}
        initialTab={profileTab}
        onUpdated={(updated) => {
          if (updated) {
            const next = { ...currentUser, ...updated }
            setCurrentUser(next)
            try {
              localStorage.setItem('aparaitech_current_user', JSON.stringify(next))
            } catch (e) {}
          }
          faceAPI.get(currentUser.email).then(d => {
            if (d.success && d.enrolled) setEnrolledFaceUrl(d.faceImageUrl)
          }).catch(() => {})
        }}
      />

      {/* Change PIN (Passcode) Modal */}
      <ChangePinModal
        isOpen={isPinOpen}
        onClose={() => setIsPinOpen(false)}
        email={currentUser?.email}
        showToast={showToast}
        onPinUpdated={(newPin) => {
          setCurrentUser(prev => ({ ...prev, passcode: newPin }))
        }}
      />

      {/* Daily Report Pre-checkout Reminder Modal */}
      {checkoutReportPrompt && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📝</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
              Daily Work Report Pending
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
              You haven&apos;t submitted your BDA + Development daily work report (10–1 Software Dev &amp; 2–7 BDA ₹6,000 Product) yet. It is recommended to submit before checking out.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setCheckoutReportPrompt(false)
                  setDailyModalOpen(true)
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
                }}
              >
                ✍️ Fill Daily Report Now
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutReportPrompt(false)
                  setFaceVerifyMode('checkout')
                  setFaceVerifyOpen(true)
                }}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  color: '#334155',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  border: '1px solid #cbd5e1',
                  cursor: 'pointer'
                }}
              >
                Proceed to Check Out (Submit Later)
              </button>
              <button
                type="button"
                onClick={() => setCheckoutReportPrompt(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  marginTop: '4px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified BDA + Development Daily Work Report Modal */}
      <DailyReportModal
        isOpen={dailyModalOpen}
        onClose={() => setDailyModalOpen(false)}
        currentUser={currentUser}
        showToast={showToast}
        onSuccess={() => {
          showToast('✅ Unified BDA + Development report submitted successfully!', '#22c55e')
          fetchEmployeeData(true)
        }}
      />

      {/* Product Conversion Modal */}
      <ConversionDataFillModal
        isOpen={addConversionOpen}
        onClose={() => setAddConversionOpen(false)}
        currentUser={currentUser}
        showToast={showToast}
        onSuccess={() => {
          if (showToast) showToast('✅ Product conversion recorded successfully!', '#16a34a')
          fetchEmployeeData()
        }}
      />
    </div>
  )
}

export default EmployeePanel
