// ── SHIFT DEFINITIONS ────────────────────────────────────────────────────────
export const SHIFTS = {
  shift_1: {
    id: 'shift_1',
    name: 'Shift 1: Software Developer',
    label: 'Shift 1 (07:00 AM - 11:00 AM)',
    department: 'Development',
    roleLabel: 'Software Developer',
    startTime: '07:00',
    endTime: '11:00',
    duration: '4 Hours',
    durationHours: 4,
    graceMinutes: 60,
    lateLoginLimit: '08:00',
    color: '#0284c7'
  },
  shift_2: {
    id: 'shift_2',
    name: 'Shift 2: BDA Phase 2',
    label: 'Shift 2 (11:00 AM - 05:00 PM)',
    department: 'BDA',
    roleLabel: 'BDA / Sales Phase 2',
    startTime: '11:00',
    endTime: '17:00',
    duration: '6 Hours',
    durationHours: 6,
    graceMinutes: 10,
    lateLoginLimit: '11:10',
    color: '#16a34a'
  },
  shift_3: {
    id: 'shift_3',
    name: 'Shift 3: BDA Phase 2 (Evening)',
    label: 'Shift 3 (05:00 PM - 11:00 PM)',
    department: 'BDA',
    roleLabel: 'BDA / Sales Evening',
    startTime: '17:00',
    endTime: '23:00',
    duration: '6 Hours',
    durationHours: 6,
    graceMinutes: 10,
    lateLoginLimit: '17:10',
    color: '#d97706'
  },
  shift_growth: {
    id: 'shift_growth',
    name: 'Shift Growth: Full Stack Growth Engineer',
    label: 'Growth Shift (09:00 AM - 05:00 PM)',
    department: 'Growth',
    roleLabel: 'Growth Engineer (Software & Lead Gen)',
    startTime: '09:00',
    endTime: '17:00',
    duration: '8 Hours',
    durationHours: 8,
    graceMinutes: 15,
    lateLoginLimit: '09:15',
    color: '#00A3C4'
  }
}

// ── GEOFENCE CONFIGURATION ───────────────────────────────────────────────────
// Aparaitech Software: Lat 18.596077, Lon 73.718054
export const GEOFENCE = {
  name: 'Aparaitech Software',
  latitude: 18.596077,
  longitude: 73.718054,
  allowedRadiusMeters: 200, // 200m office perimeter
  mapsUrl: 'https://www.google.com/maps/place/Aparaitech+Software/@18.596077,73.718054,18.38z'
}

/**
 * Great-circle distance using Haversine formula
 */
export const calculateDistanceMeters = (lat1, lon1, lat2 = GEOFENCE.latitude, lon2 = GEOFENCE.longitude) => {
  if (lat1 === undefined || lat1 === null || lon1 === undefined || lon1 === null) return null
  const numLat1 = parseFloat(lat1)
  const numLon1 = parseFloat(lon1)
  const numLat2 = parseFloat(lat2)
  const numLon2 = parseFloat(lon2)
  if (isNaN(numLat1) || isNaN(numLon1) || isNaN(numLat2) || isNaN(numLon2)) return null

  const R = 6371e3 // Earth radius in meters
  const toRad = (x) => (x * Math.PI) / 180
  const dLat = toRad(numLat2 - numLat1)
  const dLon = toRad(numLon2 - numLon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(numLat1)) * Math.cos(toRad(numLat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c)
}

// ── TEMPORARY TESTING BYPASS ────────────────────────────────────────────────
// Geofence bypassed for testing for ~15-20 minutes (until 12:25 PM IST)
export const GEOFENCE_DISABLED_UNTIL = new Date('2026-10-04T12:25:00+05:30').getTime()

export const isGeofenceBypassed = () => {
  return Date.now() < GEOFENCE_DISABLED_UNTIL
}

/**
 * Check if given latitude and longitude are within the office geofence
 */
export const checkGeofence = (latitude, longitude, maxDistance = GEOFENCE.allowedRadiusMeters) => {
  const isBypassed = isGeofenceBypassed()
  const distance = calculateDistanceMeters(latitude, longitude)

  if (isBypassed) {
    return {
      verified: true,
      distance: distance || 0,
      allowedRadius: maxDistance,
      officeName: GEOFENCE.name,
      message: `Geofence Bypassed for Testing (Active until 12:25 PM, ${distance !== null ? distance + 'm recorded' : 'Office Coordinates'})`
    }
  }

  if (distance === null) {
    return {
      verified: false,
      distance: null,
      message: 'Location data not available'
    }
  }
  const isInside = distance <= maxDistance
  return {
    verified: isInside,
    distance,
    allowedRadius: maxDistance,
    officeName: GEOFENCE.name,
    message: isInside
      ? `Within office premises (${distance}m from ${GEOFENCE.name})`
      : `Outside office premises (${distance}m away; max ${maxDistance}m allowed)`
  }
}

/**
 * Get current browser GPS location with promise and error handling
 */
export const getCurrentGpsLocation = (timeoutMs = 8000) => {
  return new Promise((resolve) => {
    // If geofence is bypassed for testing, ensure attendance can proceed smoothly even if GPS is denied or unavailable
    if (isGeofenceBypassed()) {
      if (!navigator.geolocation) {
        resolve({
          success: true,
          latitude: GEOFENCE.latitude,
          longitude: GEOFENCE.longitude,
          accuracy: 10,
          distance: 0,
          isWithinGeofence: true,
          geoMessage: 'Geofence Bypassed for Testing (Active)'
        })
        return
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords
          const geoResult = checkGeofence(latitude, longitude)
          resolve({
            success: true,
            latitude,
            longitude,
            accuracy,
            distance: geoResult.distance,
            isWithinGeofence: true,
            geoMessage: geoResult.message
          })
        },
        () => {
          // If GPS denied/failed on tester's device, fallback to office coordinates
          resolve({
            success: true,
            latitude: GEOFENCE.latitude,
            longitude: GEOFENCE.longitude,
            accuracy: 10,
            distance: 0,
            isWithinGeofence: true,
            geoMessage: 'Geofence Bypassed for Testing (Office GPS fallback)'
          })
        },
        { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 15000 }
      )
      return
    }

    if (!navigator.geolocation) {
      resolve({ success: false, error: 'Geolocation not supported by device' })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        const geoResult = checkGeofence(latitude, longitude)
        resolve({
          success: true,
          latitude,
          longitude,
          accuracy,
          distance: geoResult.distance,
          isWithinGeofence: geoResult.verified,
          geoMessage: geoResult.message
        })
      },
      (err) => {
        let msg = 'Failed to retrieve location'
        if (err.code === 1) msg = 'Location permission denied by user'
        else if (err.code === 2) msg = 'Location position unavailable'
        else if (err.code === 3) msg = 'Location request timed out'
        resolve({
          success: false,
          error: msg,
          code: err.code
        })
      },
      {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 15000
      }
    )
  })
}

