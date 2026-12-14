import React, { useState, useEffect } from 'react'
import { attendanceAPI } from '../services/api'
import { emitSyncEvent, SYNC_EVENTS } from '../utils/realtimeSync'

function MarkAttendanceModal({ isOpen, onClose, employee, onAttendanceMarked, showToast }) {
  const getTodayStr = () => new Date().toISOString().split('T')[0]
  
  const [date, setDate] = useState(getTodayStr())
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [status, setStatus] = useState('full-day')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setDate(getTodayStr())
      setCheckIn('')
      setCheckOut('')
      setStatus('full-day')
    }
  }, [isOpen, employee])

  if (!isOpen || !employee) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await attendanceAPI.manualMark({
        email: employee.email,
        date,
        checkIn,
        checkOut,
        status: status || 'full-day',
        shift: employee.shift || 'shift_1'
      })

      showToast(`✅ Attendance saved as ${status === 'full-day' ? 'Full Day' : status} for ${employee.name}`, '#22c55e')
      emitSyncEvent(SYNC_EVENTS.ATTENDANCE_UPDATED, { employeeEmail: employee.email })
      onAttendanceMarked()
      onClose()
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.message || 'Failed to save attendance'
      showToast(`❌ ${errorMsg}`, '#dc2626')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal" style={{ display: 'flex' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h3><i className="fas fa-calendar-check" style={{ marginRight: '8px' }}></i> Manual Attendance Entry</h3>
          <button className="close-modal" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Employee</label>
            <input type="text" className="auth-input" value={`${employee.name} (${employee.department || 'BDA + Development'})`} readOnly />
          </div>

          <div className="input-group">
            <label>Date</label>
            <input 
              type="date" 
              className="auth-input" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label>Attendance Status (Admin Override)</label>
            <select 
              className="auth-input" 
              value={status} 
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="full-day">Full Day (Default - Never marked as Half Day)</option>
              <option value="half-day">Half Day (Disciplinary / Manual Penalty)</option>
              <option value="quarter-day">Quarter Day (Manual Override)</option>
              <option value="worked-on-holiday">Worked on Holiday</option>
              <option value="holiday">Holiday</option>
            </select>
          </div>

          <div className="input-group">
            <label>Check-In Time *</label>
            <input 
              type="time" 
              className="auth-input" 
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Check-Out Time (optional - leaves pending if empty)</label>
            <input 
              type="time" 
              className="auth-input" 
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Saving...' : '📌 Save Attendance'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default MarkAttendanceModal
