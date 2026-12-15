/**
 * Global 3D Spatial Depth, Specular Glare & Tactile Motion Engine
 * Automatically enhances cards, KPI tiles, hero banners, and buttons across
 * all portal views while keeping fixed modals and scroll containers safe.
 */

let initialized = false

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'PATH', 'INPUT', 'SELECT', 'TEXTAREA', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'VIDEO', 'CANVAS'])

function classifyAndTagNode(el) {
  if (!(el instanceof HTMLElement)) return
  if (SKIP_TAGS.has(el.tagName)) return
  if (el.dataset.no3d === 'true' || el.classList.contains('ui-3d-checked')) return

  // Do not alter modal backdrops or fixed overlays
  const cls = typeof el.className === 'string' ? el.className : ''
  if (
    cls.includes('modal-overlay') ||
    cls.includes('mobile-drawer') ||
    cls.includes('bottom-nav-bar') ||
    cls.includes('toast') ||
    cls.includes('splash-')
  ) {
    el.classList.add('ui-3d-checked')
    return
  }

  // 1. Buttons -> 3D tactile push physics
  if (el.tagName === 'BUTTON' || (el.tagName === 'A' && el.getAttribute('download') !== null)) {
    if (
      !cls.includes('close-modal') &&
      !cls.includes('btn-icon') &&
      !cls.includes('bottom-nav-item') &&
      !cls.includes('ui-3d-btn')
    ) {
      el.classList.add('ui-3d-btn')
    }
    el.classList.add('ui-3d-checked')
    return
  }

  const styleAttr = el.getAttribute('style') || ''
  const hasRadius = styleAttr.includes('borderRadius') || parseFloat(getComputedStyle(el).borderRadius || '0') >= 10
  const hasGradient = styleAttr.includes('linear-gradient')
  const hasBorderOrShadow =
    styleAttr.includes('border') ||
    styleAttr.includes('boxShadow') ||
    styleAttr.includes('background')

  if (el.tagName === 'DIV' && hasRadius && hasBorderOrShadow && !cls.includes('app-container') && !cls.includes('main-layout') && !cls.includes('content-pane')) {
    const rect = el.getBoundingClientRect()
    // Skip zero-sized or huge root containers
    if (rect.width >= 90 && rect.height >= 48 && rect.width < window.innerWidth * 0.96) {
      if (hasGradient && rect.width >= 320 && rect.height >= 90 && rect.height <= 420 && !styleAttr.includes('position: fixed')) {
        el.classList.add('ui-3d-hero')
      } else if (
        rect.height >= 56 &&
        rect.height <= 310 &&
        rect.width <= 480 &&
        !el.querySelector('table, .modal, .modal-overlay')
      ) {
        el.classList.add('ui-3d-tile')
      } else if (
        rect.height > 120 &&
        !el.querySelector('.modal, .modal-overlay') &&
        !cls.includes('sidebar-card') &&
        !cls.includes('modal-content') &&
        !cls.includes('navbar')
      ) {
        el.classList.add('ui-3d-panel')
      }
    }
  }

  el.classList.add('ui-3d-checked')
}

function scanTree(root) {
  if (!root || !(root instanceof HTMLElement)) return
  classifyAndTagNode(root)
  const candidates = root.querySelectorAll('button, a[download], div[style]')
  for (let i = 0; i < candidates.length; i++) {
    classifyAndTagNode(candidates[i])
  }
}

export function initGlobal3DEffects() {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return () => {}
  initialized = true

  let rafScanId = null
  const scheduleScan = () => {
    if (rafScanId) return
    rafScanId = requestAnimationFrame(() => {
      rafScanId = null
      scanTree(document.body)
    })
  }

  // Initial pass after hydration/paint
  setTimeout(scheduleScan, 60)

  const observer = new MutationObserver((mutations) => {
    for (let i = 0; i < mutations.length; i++) {
      if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
        scheduleScan()
        break
      }
    }
  })

  observer.observe(document.body, { childList: true, subtree: true })

  // Interactive 3D tilt + cursor spotlight only on pointer-fine devices (desktop mouse)
  const supportsFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches
  let activeTiltEl = null
  let rafMoveId = null
  let lastEvent = null

  const TILT_SELECTOR = '.stat-card, .ui-3d-tile, .ui-3d-hero, .login-card-container, .auth-card'

  const resetTilt = (el) => {
    if (!el) return
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
    el.style.removeProperty('--mx')
    el.style.removeProperty('--my')
    el.classList.remove('ui-3d-tilting')
  }

  const processPointerMove = () => {
    rafMoveId = null
    const e = lastEvent
    if (!e) return

    const target = e.target instanceof HTMLElement ? e.target.closest(TILT_SELECTOR) : null
    if (activeTiltEl && activeTiltEl !== target) {
      resetTilt(activeTiltEl)
      activeTiltEl = null
    }
    if (!target || target.dataset.no3d === 'true') return

    const rect = target.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))

    // Subtle, classy 3D tilt angle (gentler on wide cards)
    const maxDeg = rect.width > 500 ? 2.4 : 6.0
    const rx = ((0.5 - py) * 2 * maxDeg).toFixed(2)
    const ry = ((px - 0.5) * 2 * maxDeg).toFixed(2)

    activeTiltEl = target
    target.classList.add('ui-3d-tilting')
    target.style.setProperty('--rx', `${rx}deg`)
    target.style.setProperty('--ry', `${ry}deg`)
    target.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    target.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }

  const onPointerMove = (e) => {
    if (!supportsFinePointer) return
    lastEvent = e
    if (!rafMoveId) {
      rafMoveId = requestAnimationFrame(processPointerMove)
    }
  }

  const onPointerLeaveWindow = () => {
    if (activeTiltEl) {
      resetTilt(activeTiltEl)
      activeTiltEl = null
    }
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('blur', onPointerLeaveWindow, { passive: true })

  return () => {
    initialized = false
    observer.disconnect()
    document.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('blur', onPointerLeaveWindow)
    if (rafScanId) cancelAnimationFrame(rafScanId)
    if (rafMoveId) cancelAnimationFrame(rafMoveId)
  }
}
