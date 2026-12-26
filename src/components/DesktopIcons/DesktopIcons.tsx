import { useEffect, useState } from 'react'
import type { PageVariant } from '../../types/variant'
import {
  dispatchOpenContextMenu,
  dispatchOpenPopup,
  readPopupState,
  type PopupWindowState,
} from '../../lib/windowEvents'

import myComputerIcon from '../../assets/images/icons/My Computer/My Computer_64x64.webp'
import explorerIcon from '../../assets/images/icons/Explorer/Explorer_64x64.webp'
import chatIcon from '../../assets/images/icons/Rename/Rename_64x64.webp'
import spyifyIcon from '../../assets/images/icons/IE Media/IE Media_64x64.webp'
import musicIcon from '../../assets/images/icons/Volume/Volume_64x64.webp'
import socialsIcon from '../../assets/images/icons/Connection Status/Connection Status_64x64.webp'
import adBlockerIcon from '../../assets/images/icons/Lock/Lock_64x64.webp'
import shortcutOverlayIcon from '../../assets/images/icons/Shortcut overlay/Shortcut overlay_64x64.webp'

import './desktopIcons.css'

interface DesktopApp {
  id: string
  label: string
  icon: string
  unclosable?: boolean
}

const DESKTOP_APPS: DesktopApp[] = [
  { id: 'kvvzxyzpopup', label: 'kvvz.xyz', icon: myComputerIcon },
  { id: 'explorer', label: 'explorer', icon: explorerIcon },
  { id: 'chat', label: 'chat', icon: chatIcon },
  { id: 'spyify', label: 'spyify', icon: spyifyIcon },
  { id: 'music', label: 'music', icon: musicIcon, unclosable: true },
  { id: 'socials', label: 'socials', icon: socialsIcon },
  { id: 'adBlocker', label: 'adBlocker', icon: adBlockerIcon, unclosable: true },
]

function getWindowState(id: string): PopupWindowState {
  const el = document.getElementById(id)
  const saved = readPopupState(id)
  if (saved?.closed) return 'closed'
  if (saved?.minimized || (el && el.style.display === 'none')) return 'minimized'
  return 'open'
}

type Props = {
  variant: PageVariant
}

export default function DesktopIcons({ variant }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest('.desktop-icon')) {
        setSelectedId(null)
      }
    }

    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (target.closest('.popup, .taskbar, .context-menu, .desktop-icon')) return
      e.preventDefault()
      dispatchOpenContextMenu({
        x: e.clientX,
        y: e.clientY,
        targetType: 'desktop',
      })
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('contextmenu', onContextMenu)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('contextmenu', onContextMenu)
    }
  }, [])

  function handleIconClick(app: DesktopApp) {
    setSelectedId(app.id)
    dispatchOpenPopup(app.id)
  }

  function handleIconContextMenu(e: React.MouseEvent, app: DesktopApp) {
    e.preventDefault()
    e.stopPropagation()
    setSelectedId(app.id)
    const popupEl = document.getElementById(app.id)
    const unclosable = popupEl?.classList.contains('unclosable') ?? Boolean(app.unclosable)
    dispatchOpenContextMenu({
      x: e.clientX,
      y: e.clientY,
      targetType: 'desktop-icon',
      popupId: app.id,
      title: app.label,
      iconSrc: app.icon,
      unclosable,
      state: getWindowState(app.id),
    })
  }

  return (
    <div
      className={`desktop-icons desktop-variant-${variant}`}
      aria-label="Desktop applications"
    >
      {DESKTOP_APPS.map((app) => (
        <button
          key={app.id}
          type="button"
          className={`desktop-icon${selectedId === app.id ? ' selected' : ''}`}
          onClick={() => handleIconClick(app)}
          onContextMenu={(e) => handleIconContextMenu(e, app)}
          title={`Open ${app.label}`}
        >
          <span className="desktop-icon-art">
            <img
              className="desktop-icon-img"
              src={app.icon}
              width={44}
              height={44}
              alt=""
              draggable={false}
            />
            <img
              className="desktop-shortcut-overlay"
              src={shortcutOverlayIcon}
              width={44}
              height={44}
              alt=""
              draggable={false}
              aria-hidden="true"
            />
          </span>
          <span className="desktop-icon-label">{app.label}</span>
        </button>
      ))}
    </div>
  )
}
