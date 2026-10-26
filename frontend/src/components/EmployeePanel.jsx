import React, { useState, useEffect } from 'react'
import { attendanceAPI, holidayAPI, faceAPI, reportsAPI } from '../services/api'
import { emitSyncEvent, SYNC_EVENTS, useAutoRefresh } from '../utils/realtimeSync'
import { API_URL } from '../services/api'
import ChangePwdModal from './ChangePwdModal'
import ChangePinModal from './ChangePinModal'
import FaceVerificationModal from './FaceVerificationModal'
import EmployeeProfileModal from './EmployeeProfileModal'
import DailyReportModal from './DailyReportModal'
import SoftwareDailyReportModal from './SoftwareDailyReportModal'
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

  const isAshvini = currentUser?.email?.toLowerCase() === 'rajputaashu204@gmail.com' ||
    String(currentUser?.empId) === 'AP7096' ||
    String(currentUser?.empId) === '7096' ||
    (currentUser?.name && currentUser.name.toLowerCase().includes('ashvini'))

  const isDev = currentUser?.department === 'Development' || 
    currentUser?.department === 'Software Development' || 
    (currentUser?.department || '').toLowerCase().includes('software') ||
    currentUser?.role === 'developer' || 
    currentUser?.shift === 'shift_1' ||
    isAshvini

  const isBda = (currentUser?.department === 'BDA' || (currentUser?.department || '').toLowerCase().includes('bda') || currentUser?.shift === 'shift_2' || currentUser?.shift === 'shift_3') || isAshvini

  const [dailyModalType, setDailyModalType] = useState(() => (
    isAshvini ? 'software' : ((currentUser?.department || '').toLowerCase().includes('software') || (currentUser?.department || '').toLowerCase().includes('development') || currentUser?.role === 'developer' ? 'software' : 'bda')
  ))

  const [selectedShift, setSelectedShift] = useState(() => {
    if (isAshvini) {
      const now = new Date()
      const currentMin = now.getHours() * 60 + now.getMinutes()
      return currentMin < (11 * 60) ? 'shift_1' : 'shift_2'
    }
    if (isBda) {
      const now = new Date()
      const currentMin = now.getHours() * 60 + now.getMinutes()
      return currentMin >= (16 * 60 + 30) ? 'shift_3' : (currentUser?.shift === 'shift_3' ? 'shift_3' : 'shift_2')
    }
    return currentUser?.shift || (isDev ? 'shift_1' : 'shift_2')
  })

  const getTodayStr = () => new Date().toISOString().split('T')[0]
  
  const todayStr = getTodayStr()
  const todayRecords = history.filter(r => r.date === todayStr)
  const currentShiftRecord = isAshvini
    ? (todayRecords.find(r => r.shift === selectedShift) || (selectedShift === 'shift_1' ? todayRecords.find(r => !r.shift) : null) || null)
    : (todayRecords[0] || null)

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

      // Find if there is an active session
      const sessions = Array.isArray(data) ? [] : (data.liveSessions || [])
      const userSession = sessions.find(s => s.employeeEmail === currentUser.email)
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
      const today = new Date().toISOString().split('T')[0]
      const checkInRes = await attendanceAPI.checkIn(currentUser.email, time, coords, selectedShift)
      
      const [chH, chM] = time.split(':').map(Number)
      const curMins = (chH || 0) * 60 + (chM || 0)
      const activeShift = selectedShift || (isAshvini ? 'shift_1' : (currentUser?.department === 'BDA' ? 'shift_2' : (currentUser?.shift || 'shift_1')))
      const isLateSoftware = activeShift === 'shift_1' && curMins > (8 * 60)
      const isLateBda = activeShift === 'shift_2' && curMins > (11 * 60 + 10)
      const isLateEvening = activeShift === 'shift_3' && curMins > (17 * 60 + 10)

      if (checkInRes?.isLateCheckIn || isLateSoftware || isLateBda || isLateEvening) {
        const cutoffStr = activeShift === 'shift_1' ? '08:00 AM' : (activeShift === 'shift_3' ? '05:10 PM' : '11:10 AM')
        showToast(`⚠️ Checked in at ${time} (After ${cutoffStr} cutoff — marked as Half Day)`, '#d97706')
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

  const todayKolkataDate = (() => {
    try {
      const now = new Date()
      const kolkataStr = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
      const kDate = new Date(kolkataStr)
      const year = kDate.getFullYear()
      const month = String(kDate.getMonth() + 1).padStart(2, '0')
      const day = String(kDate.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    } catch {
      return new Date().toISOString().split('T')[0]
    }
  })()
  const isTwoReportsToday = todayKolkataDate === '2026-10-13'

  return (
    <div id="employeePanel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* ── Today Special: Mandatory 2-Slot Daily Report Notice Banner ── */}
      {isTwoReportsToday && (
        <div style={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
          borderRadius: '16px',
          padding: '1.1rem 1.5rem',
          color: '#ffffff',
          boxShadow: '0 8px 24px -4px rgba(49, 46, 129, 0.4)',
          border: '1px solid rgba(165, 180, 252, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          animation: 'pulse 3s infinite alternate'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', maxWidth: '750px' }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              flexShrink: 0
            }}>
              📢
            </div>
            <div>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>MANDATORY NOTICE: 2 Daily Reports Required (Today Only - 13 Oct 2026)</span>
                <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '999px', background: '#ef4444', color: '#fff', fontWeight: 700 }}>
                  URGENT
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#c7d2fe', lineHeight: 1.45 }}>
                All BDA team members must submit their daily report <strong>twice today</strong>:
                <br />
                🍱 <strong>Slot 1 (Pre-Lunch):</strong> Before going for lunch break &nbsp;|&nbsp;
                🚪 <strong>Slot 2 (On Logout):</strong> Final report before checking out.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDailyModalOpen(true)}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              color: '#78350f',
              fontWeight: 800,
              fontSize: '0.85rem',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
              whiteSpace: 'nowrap'
            }}
          >
            ✍️ Open Daily Report
          </button>
        </div>
      )}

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

          {isAshvini ? (
            <>
              <button
                onClick={() => {
                  setDailyModalType('software')
                  setDailyModalOpen(true)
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
                <i className="fas fa-code"></i>
                💻 Software Report
              </button>

              <button
                onClick={() => {
                  setDailyModalType('bda')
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
                <i className="fas fa-chart-line"></i>
                📊 BDA Report
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setDailyModalType(isDev ? 'software' : 'bda')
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
              Daily Report
            </button>
          )}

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
          const activeShiftKey = activeSession?.shift || selectedShift || (isDev ? 'shift_1' : 'shift_2')
          const userShift = SHIFTS[activeShiftKey] || SHIFTS.shift_2
          return (
            <>
              {isAshvini && !activeSession && (
                <div style={{
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a' }}>
                      ⚡ Select Active Shift (Dual Shift Profile)
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#0369a1', fontWeight: '700' }}>
                      Assigned: Software (07:00 AM – 11:00 AM) &amp; BDA (11:00 AM – 05:00 PM)
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedShift('shift_1')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selectedShift === 'shift_1' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                        background: selectedShift === 'shift_1' ? '#eff6ff' : '#ffffff',
                        color: selectedShift === 'shift_1' ? '#1d4ed8' : '#475569',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '800' }}>💻 Shift 1: Software Developer</div>
                      <div style={{ fontSize: '0.74rem' }}>07:00 AM – 11:00 AM (4 Hours)</div>
                      <div style={{ fontSize: '0.70rem', color: '#1d4ed8', marginTop: '2px', fontWeight: '600' }}>
                        {history.some(r => r.date === getTodayStr() && r.shift === 'shift_1' && r.checkOut) ? '✅ Completed Today' : 'Cutoff: 08:00 AM (After = Half Day)'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedShift('shift_2')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selectedShift === 'shift_2' ? '2px solid #16a34a' : '1px solid #cbd5e1',
                        background: selectedShift === 'shift_2' ? '#dcfce7' : '#ffffff',
                        color: selectedShift === 'shift_2' ? '#14532d' : '#475569',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '800' }}>📊 Shift 2: BDA Phase 2</div>
                      <div style={{ fontSize: '0.74rem' }}>11:00 AM – 05:00 PM (6 Hours)</div>
                      <div style={{ fontSize: '0.70rem', color: '#166534', marginTop: '2px', fontWeight: '600' }}>
                        {history.some(r => r.date === getTodayStr() && r.shift === 'shift_2' && r.checkOut) ? '✅ Completed Today' : 'Cutoff: 11:10 AM (After = Half Day)'}
                      </div>
                    </button>
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#475569', marginTop: '6px' }}>
                    ℹ️ You can attend and complete <strong>both</strong> shifts today. Select the shift you are currently attending.
                  </div>
                </div>
              )}

              {!isAshvini && isBda && !activeSession && (!currentShiftRecord || !currentShiftRecord.checkOut) && (
                <div style={{
                  background: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a' }}>
                      ⚡ Select Today's Shift (Shift 2 or Shift 3)
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Shift 1 is strictly for Software Developers
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedShift('shift_2')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selectedShift === 'shift_2' ? '2px solid #16a34a' : '1px solid #cbd5e1',
                        background: selectedShift === 'shift_2' ? '#dcfce7' : '#ffffff',
                        color: selectedShift === 'shift_2' ? '#14532d' : '#475569',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '800' }}>Shift 2: BDA Phase 2</div>
                      <div style={{ fontSize: '0.74rem' }}>11:00 AM – 05:00 PM (6 Hours)</div>
                      <div style={{ fontSize: '0.70rem', color: '#166534', marginTop: '2px', fontWeight: '600' }}>Cutoff: 11:10 AM (After = Half Day)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedShift('shift_3')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selectedShift === 'shift_3' ? '2px solid #d97706' : '1px solid #cbd5e1',
                        background: selectedShift === 'shift_3' ? '#fef3c7' : '#ffffff',
                        color: selectedShift === 'shift_3' ? '#78350f' : '#475569',
                        fontWeight: '700',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '800' }}>Shift 3: BDA Phase 2 (Evening)</div>
                      <div style={{ fontSize: '0.74rem' }}>05:00 PM – 11:00 PM (6 Hours)</div>
                    </button>
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#475569', marginTop: '6px' }}>
                    ℹ️ <strong>BDA Phase 2 Policy:</strong> Attendance login time is up to <strong>11:10 AM</strong>. Check-in after 11:10 AM is automatically marked as <strong>Half Day</strong>.
                  </div>
                </div>
              )}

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

                {isAshvini ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setDailyModalType('software')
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
                      title="Submit software developer work report (Shift 1)"
                    >
                      <i className="fas fa-code"></i> 💻 Software Report
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDailyModalType('bda')
                        setDailyModalOpen(true)
                      }}
                      style={{
                        padding: '12px 18px',
                        borderRadius: '10px',
                        border: '1.5px solid #059669',
                        background: '#ecfdf5',
                        color: '#047857',
                        fontWeight: '700',
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 4px rgba(5, 150, 105, 0.1)'
                      }}
                      title="Submit BDA work report (Shift 2)"
                    >
                      <i className="fas fa-chart-line"></i> 📊 BDA Report
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDailyModalType(isDev ? 'software' : 'bda')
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
                    title="Submit or edit your daily work report for today or any previous date"
                  >
                    <i className="fas fa-file-signature"></i> 📝 Daily Work Report
                  </button>
                )}
              </div>

              <div className="rule-card">
                <small>
                  <i className="fas fa-info-circle" style={{ marginRight: '6px' }}></i> 
                  <strong>Shift Rules ({userShift.name}):</strong> Shift hours {userShift.startTime} to {userShift.endTime} ({userShift.duration}). Full Day requires login by {userShift.lateLoginLimit || '08:00 AM'} and completing shift hours. Check-in after {userShift.lateLoginLimit || '08:00 AM'} is marked as Half Day. Check-in/out must be verified within {GEOFENCE.allowedRadiusMeters}m of {GEOFENCE.name}.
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
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>
              {checkoutSlotPrompt?.isTwoReportsDay ? (checkoutSlotPrompt?.submissionCount === 1 ? '🚪' : '🍱') : '📝'}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
              {checkoutSlotPrompt?.isTwoReportsDay
                ? (checkoutSlotPrompt?.submissionCount === 1
                    ? 'Slot 2 (Logout Report) Pending'
                    : 'Daily Work Reports Pending (Slot 1 & 2)')
                : 'Daily Work Report Pending'}
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
              {checkoutSlotPrompt?.isTwoReportsDay
                ? (checkoutSlotPrompt?.submissionCount === 1
                    ? 'You have submitted your Pre-Lunch report (Slot 1), but today requires two daily reports. Your final Slot 2 (Logout Report) is still pending before checkout.'
                    : 'For today (13 Oct 2026), all associates must submit daily reports in two slots (Pre-Lunch and Logout). You have not submitted your reports yet. Please submit your daily report now.')
                : "You haven't submitted your daily work report for today yet. It is recommended to submit before leaving, but you can also submit it later at any time."}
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

      {/* Daily Report Modal (Role & Department Aware) */}
      {(dailyModalType === 'software') ? (
        <SoftwareDailyReportModal
          isOpen={dailyModalOpen}
          onClose={() => setDailyModalOpen(false)}
          currentUser={currentUser}
          showToast={showToast}
          onReportSubmitted={() => {
            showToast('✅ Software daily report submitted successfully!', '#22c55e')
            fetchEmployeeData(true)
          }}
        />
      ) : (
        <DailyReportModal
          isOpen={dailyModalOpen}
          onClose={() => setDailyModalOpen(false)}
          currentUser={currentUser}
          showToast={showToast}
          onSuccess={() => {
            showToast('✅ Daily report submitted successfully!', '#22c55e')
            fetchEmployeeData(true)
          }}
        />
      )}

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
