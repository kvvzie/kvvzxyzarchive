import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import {
  dispatchClosePopup,
  dispatchMinimizeAllPopups,
  dispatchMinimizePopup,
  dispatchOpenAllPopups,
  dispatchOpenPopup,
  dispatchResetAllPopups,
  dispatchResetPopup,
  type ContextMenuPayload,
} from '../../lib/windowEvents'
import { isSoundsEnabled, toggleSounds } from '../../lib/sounds'

import exitIcon from '../../assets/images/icons/Exit/Exit_32x32.webp'
import padlockIcon from '../../assets/images/icons/Padlock/Padlock_32x32.webp'
import volumeOnIcon from '../../assets/images/icons/Volume Alt/Volume Alt_32x32.webp'
import muteIcon from '../../assets/images/icons/Mute/Mute_32x32.webp'
import minimizeIcon from '../../assets/images/icons/Minimize/Minimize_32x32.webp'
import restoreIcon from '../../assets/images/icons/Restore/Restore_32x32.webp'
import maximizeIcon from '../../assets/images/icons/Maximize/Maximize_32x32.webp'
import undoIcon from '../../assets/images/icons/Undo/Undo_32x32.webp'
import desktopIcon from '../../assets/images/icons/Desktop/Desktop_32x32.webp'
import appWindowIcon from '../../assets/images/icons/Application Window/Application Window_32x32.webp'
import systemRestoreIcon from '../../assets/images/icons/System Restore/System Restore_32x32.webp'
import refreshIcon from '../../assets/images/icons/IE Refresh/IE Refresh_32x32.webp'

import './contextMenu.css'

type Props = {
  variant: PageVariant
  initialMenu?: ContextMenuPayload | null
}

interface MenuItem {
  type: 'item' | 'divider'
  label?: string
  iconSrc?: string
  hint?: string
  danger?: boolean
  onClick?: () => void
}

export default function ContextMenu({ variant, initialMenu = null }: Props) {
  const [menu, setMenu] = useState<ContextMenuPayload | null>(initialMenu)
  const [pos, setPos] = useState(() =>
    initialMenu ? { x: initialMenu.x, y: initialMenu.y } : { x: 0, y: 0 }
  )
  const [soundsOn, setSoundsOn] = useState(() => isSoundsEnabled())
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<ContextMenuPayload>).detail
      setSoundsOn(isSoundsEnabled())
      setMenu(detail)
      setPos({ x: detail.x, y: detail.y })
    }

    const onClose = () => setMenu(null)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null)
    }
    const onSoundsChange = (e: Event) => {
      setSoundsOn(Boolean((e as CustomEvent<{ enabled: boolean }>).detail?.enabled))
    }

    window.addEventListener('contextmenu:open', onOpen)
    window.addEventListener('click', onClose)
    window.addEventListener('blur', onClose)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('sounds:change', onSoundsChange)
    return () => {
      window.removeEventListener('contextmenu:open', onOpen)
      window.removeEventListener('click', onClose)
      window.removeEventListener('blur', onClose)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('sounds:change', onSoundsChange)
    }
  }, [])

  useLayoutEffect(() => {
    if (!menu || !menuRef.current) return
    const rect = menuRef.current.getBoundingClientRect()
    const pad = 6
    const maxX = Math.max(pad, window.innerWidth - rect.width - pad)
    const maxY = Math.max(pad, window.innerHeight - rect.height - pad)
    const nextX = Math.max(pad, Math.min(menu.x, maxX))
    const nextY = Math.max(pad, Math.min(menu.y, maxY))
    setPos({ x: nextX, y: nextY })
  }, [menu])

  if (!menu) return null

  const items: MenuItem[] = []
  const isAppMenu =
    menu.targetType === 'popup' ||
    menu.targetType === 'taskbar' ||
    menu.targetType === 'desktop-icon'

  if (isAppMenu && menu.popupId) {
    const id = menu.popupId
    const isHidden = menu.state === 'minimized' || menu.state === 'closed'

    if (isHidden) {
      items.push({
        type: 'item',
        iconSrc: restoreIcon,
        label: menu.state === 'closed' ? 'Open' : 'Restore',
        onClick: () => dispatchOpenPopup(id),
      })
    } else {
      items.push({
        type: 'item',
        iconSrc: maximizeIcon,
        label: 'Bring to Front',
        onClick: () => dispatchOpenPopup(id),
      })
      items.push({
        type: 'item',
        iconSrc: minimizeIcon,
        label: 'Minimize',
        onClick: () => dispatchMinimizePopup(id),
      })
    }

    items.push({
      type: 'item',
      iconSrc: undoIcon,
      label: 'Reset Position',
      onClick: () => dispatchResetPopup(id),
    })

    items.push({ type: 'divider' })

    items.push({
      type: 'item',
      iconSrc: menu.unclosable ? padlockIcon : exitIcon,
      label: 'Close',
      hint: menu.unclosable ? 'locked' : undefined,
      danger: !menu.unclosable,
      onClick: () => dispatchClosePopup(id),
    })

    if (menu.targetType === 'taskbar') {
      items.push({ type: 'divider' })
      items.push({
        type: 'item',
        iconSrc: desktopIcon,
        label: 'Show Desktop',
        onClick: () => dispatchMinimizeAllPopups(),
      })
      items.push({
        type: 'item',
        iconSrc: appWindowIcon,
        label: 'Show All Apps',
        onClick: () => dispatchOpenAllPopups(),
      })
      items.push({
        type: 'item',
        iconSrc: systemRestoreIcon,
        label: 'Reset All Windows',
        onClick: () => dispatchResetAllPopups(),
      })
    }
  } else {
    items.push({
      type: 'item',
      iconSrc: appWindowIcon,
      label: 'Show All Apps',
      onClick: () => dispatchOpenAllPopups(),
    })
    items.push({
      type: 'item',
      iconSrc: desktopIcon,
      label: 'Show Desktop',
      onClick: () => dispatchMinimizeAllPopups(),
    })
    items.push({
      type: 'item',
      iconSrc: systemRestoreIcon,
      label: 'Reset All Windows',
      onClick: () => dispatchResetAllPopups(),
    })
    items.push({ type: 'divider' })
    items.push({
      type: 'item',
      iconSrc: soundsOn ? volumeOnIcon : muteIcon,
      label: `Click Sounds: ${soundsOn ? 'ON' : 'OFF'}`,
      onClick: () => toggleSounds(),
    })
    items.push({
      type: 'item',
      iconSrc: refreshIcon,
      label: 'Refresh',
      onClick: () => window.location.reload(),
    })
  }

  const variantClass = getPopupVariantClass(variant)

  return (
    <div
      ref={menuRef}
      id="contextMenu"
      className={`context-menu aero-context-menu ${variantClass}`}
      style={{ left: `${pos.x}px`, top: `${pos.y}px`, display: 'block' }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {menu.title && isAppMenu && (
        <div className="context-menu-header">
          <span className="context-menu-gutter context-menu-header-gutter">
            {menu.iconSrc && (
              <img
                src={menu.iconSrc}
                alt=""
                draggable={false}
                className="context-menu-header-icon"
              />
            )}
          </span>
          <span className="context-menu-header-title">{menu.title}</span>
        </div>
      )}
      {items.map((item, idx) =>
        item.type === 'divider' ? (
          <div
            key={`div-${idx}`}
            className="context-menu-divider"
          />
        ) : (
          <button
            key={`${item.label}-${idx}`}
            type="button"
            className={`context-menu-item${item.danger ? ' danger' : ''}`}
            onClick={() => {
              item.onClick?.()
              setMenu(null)
            }}
          >
            <span className="context-menu-gutter">
              {item.iconSrc && (
                <img
                  src={item.iconSrc}
                  alt=""
                  draggable={false}
                  className="context-menu-icon"
                />
              )}
            </span>
            <span className="context-menu-label">{item.label}</span>
            {item.hint && <span className="context-menu-hint">{item.hint}</span>}
          </button>
        )
      )}
    </div>
  )
}
