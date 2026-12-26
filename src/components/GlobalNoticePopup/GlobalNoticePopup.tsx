import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import Popup from '../Popup/Popup'
import { bringPopupToFront } from '../Popup/popupHelpers'
import alertIcon32 from '../../assets/images/icons/Alert/Alert_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import { getLatestAnnouncement } from '../../lib/announcement'
import { loadAllSiteIcons, loadSiteIcon } from '../../lib/iconRegistry'
import { musicForceDefaultTrack } from '../../lib/musicController'
import { readPopupState } from '../../lib/windowEvents'

import './globalNoticePopup.css'

const DISMISSED_KEY = 'globalNoticeDismissedRev'

interface DynamicPopupColors {
  bodyBg?: string
  textColor?: string
  borderColor?: string
  headerBg?: string
  headerText?: string
  headerBorderBottom?: string
}

interface DynamicPopupConfig {
  title?: string
  icon?: string
  defaultTrack?: string
  scalable?: boolean
  closable?: boolean
  alwaysOnTop?: boolean
  defaultPos?: {
    top?: string
    bottom?: string
    left?: string
    width?: string
    height?: string
  }
  colors?: DynamicPopupColors
}

interface DynamicPopupProps {
  icons: Record<string, string>
  variant: PageVariant
  onClose: () => void
}

interface CompiledModule {
  Component: React.ComponentType<DynamicPopupProps> | null
  config: DynamicPopupConfig
  error: string | null
}

function isSecureOriginForDynamicPopup(): boolean {
  if (typeof window === 'undefined') return false
  const { protocol, hostname } = window.location
  if (protocol === 'https:') return true
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1'
  )
}

function evaluatePopupModule(code?: string): CompiledModule {
  if (!code || !isSecureOriginForDynamicPopup()) {
    return { Component: null, config: {}, error: null }
  }
  try {
    const exportsObj: Record<string, unknown> = {}
    const moduleObj: { exports: Record<string, unknown> } = {
      exports: exportsObj,
    }
    const requireShim = (id: string) => {
      if (id === 'react') return React
      throw new Error(`Unsupported import in GlobalPopup.tsx: ${id}`)
    }
    const runner = new Function('exports', 'module', 'require', 'React', code)
    runner(exportsObj, moduleObj, requireShim, React)
    const mod = moduleObj.exports ?? exportsObj
    const Component =
      typeof mod.default === 'function'
        ? (mod.default as React.ComponentType<DynamicPopupProps>)
        : null
    const config =
      mod.popupConfig && typeof mod.popupConfig === 'object'
        ? (mod.popupConfig as DynamicPopupConfig)
        : {}
    return { Component, config, error: null }
  } catch (err) {
    return {
      Component: null,
      config: {},
      error: err instanceof Error ? err.message : String(err),
    }
  }
}

class PopupErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: number },
  { error: string | null }
> {
  state: { error: string | null } = { error: null }

  static getDerivedStateFromError(err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) }
  }

  componentDidUpdate(prevProps: { resetKey: number }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="global-notice-error">
          popup render error: {this.state.error}
        </div>
      )
    }
    return this.props.children
  }
}

function readDismissedRevision(): number {
  try {
    const raw = sessionStorage.getItem(DISMISSED_KEY)
    return raw ? Number(raw) || 0 : 0
  } catch {
    return 0
  }
}

type Props = {
  variant: PageVariant
}

function subscribeAnnouncement(onStoreChange: () => void) {
  window.addEventListener('site:announcement', onStoreChange)
  return () => window.removeEventListener('site:announcement', onStoreChange)
}

export default function GlobalNoticePopup({ variant }: Props) {
  const announcement = useSyncExternalStore(
    subscribeAnnouncement,
    getLatestAnnouncement,
    () => null
  )
  const [dismissedRev, setDismissedRev] = useState<number>(() =>
    readDismissedRevision()
  )
  const [loadedIcon, setLoadedIcon] = useState<{
    iconName: string
    url: string
  } | null>(null)
  const [allIcons, setAllIcons] = useState<Record<string, string>>({})
  const popupRef = useRef<HTMLDivElement>(null)

  const isEnabled =
    Boolean(announcement?.enabled) && isSecureOriginForDynamicPopup()
  const visible =
    isEnabled && (announcement?.revision ?? 0) !== dismissedRev

  const compiled = useMemo(
    () => (isEnabled ? evaluatePopupModule(announcement?.code) : null),
    [isEnabled, announcement?.code]
  )

  const cfg = compiled?.config ?? {}
  const colors = cfg.colors
  const resolvedIcon =
    cfg.icon && loadedIcon?.iconName === cfg.icon ? loadedIcon.url : alertIcon32

  useEffect(() => {
    if (!isEnabled || !cfg.defaultTrack) return
    const key = `${announcement?.revision ?? 0}:${cfg.defaultTrack.trim().toLowerCase()}`
    musicForceDefaultTrack(cfg.defaultTrack, key)
  }, [isEnabled, announcement?.revision, cfg.defaultTrack])

  useEffect(() => {
    if (!visible) return
    let active = true
    void loadAllSiteIcons().then((map) => {
      if (active) setAllIcons(map)
    })
    const iconName = cfg.icon
    if (iconName) {
      void loadSiteIcon(iconName).then((url) => {
        if (active) setLoadedIcon({ iconName, url: url || alertIcon32 })
      })
    }
    return () => {
      active = false
    }
  }, [visible, cfg.icon])

  useLayoutEffect(() => {
    const el = popupRef.current
    if (!visible || !el) return

    const entries: Array<[string, string, string | undefined]> = [
      ['--gn-body-bg', 'data-gn-body-bg', colors?.bodyBg],
      ['--gn-text-color', 'data-gn-text', colors?.textColor],
      ['--gn-border-color', 'data-gn-border', colors?.borderColor],
      ['--gn-header-bg', 'data-gn-header-bg', colors?.headerBg],
      ['--gn-header-text', 'data-gn-header-text', colors?.headerText],
      ['--gn-header-border', 'data-gn-header-border', colors?.headerBorderBottom],
    ]
    for (const [prop, attr, val] of entries) {
      if (val) {
        el.style.setProperty(prop, val)
        el.setAttribute(attr, '1')
      } else {
        el.style.removeProperty(prop)
        el.removeAttribute(attr)
      }
    }
    if (!readPopupState('globalNotice')?.minimized) {
      bringPopupToFront(el)
    }
  }, [visible, announcement?.revision, colors])

  if (!visible || !announcement || !compiled) return null

  function handleClose() {
    const rev = announcement?.revision ?? 0
    setDismissedRev(rev)
    try {
      sessionStorage.setItem(DISMISSED_KEY, String(rev))
    } catch {
      // ignore storage errors
    }
  }

  const DynamicContent = compiled.Component
  const defaultPos = cfg.defaultPos ?? {
    top: '20%',
    left: '36%',
    width: '360px',
    height: '210px',
  }

  return (
    <Popup
      key={announcement.revision}
      id="globalNotice"
      title={cfg.title || 'notice'}
      iconSrc={resolvedIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      nonScalable={cfg.scalable === false}
      unclosable={cfg.closable !== true}
      alwaysOnTop={cfg.alwaysOnTop !== false}
      popupRef={popupRef}
      ignoreSavedClosed
      onClose={handleClose}
      defaultPos={defaultPos}
    >
      <div className="popupContent global-notice-content">
        {compiled.error ? (
          <div className="global-notice-error">
            popup compile error: {compiled.error}
          </div>
        ) : DynamicContent ? (
          <PopupErrorBoundary resetKey={announcement.revision}>
            <DynamicContent
              icons={allIcons}
              variant={variant}
              onClose={handleClose}
            />
          </PopupErrorBoundary>
        ) : null}
      </div>
    </Popup>
  )
}
