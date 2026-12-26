import { useEffect, useState } from 'react'
import type { PageVariant } from '../../types/variant'
import { getTaskbarVariantClass } from '../../lib/variantClasses'
import {
  dispatchMinimizePopup,
  dispatchOpenContextMenu,
  dispatchOpenPopup,
  type PopupWindowState,
  type TaskbarEntry,
} from '../../lib/windowEvents'
import homeLogoImg from '../../assets/images/taskbarlogodrainv2/taskbarlogodrainv2.webp'
import influenceLogoImg from '../../assets/images/taskbarlogomlg/taskbarlogomlg.webp'
import interestsRedLogoImg from '../../assets/images/windnowsxplogo2010red/windnowsxplogo2010red.webp'
import interestsPinkLogoImg from '../../assets/images/windnowsxplogo2010pink/windnowsxplogo2010pink.webp'
import interestsGreenLogoImg from '../../assets/images/windnowsxplogo2010green/windnowsxplogo2010green.webp'
import defaultLogoImg from '../../assets/images/taskbarlogo/taskbarlogo.webp'

import './taskbar.css'

type Props = { variant: PageVariant }

function getTaskbarLogo(variant: PageVariant, bodyTheme: string) {
  if (variant === 'influence') return influenceLogoImg
  if (variant === 'interests') {
    if (bodyTheme === 'theme-pink') return interestsPinkLogoImg
    if (bodyTheme === 'theme-green') return interestsGreenLogoImg
    return interestsRedLogoImg
  }
  if (variant === 'home') return homeLogoImg
  return defaultLogoImg
}

export default function Taskbar({ variant }: Props) {
  const [items, setItems] = useState<TaskbarEntry[]>([])
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [bodyTheme, setBodyTheme] = useState('theme-red')

  useEffect(() => {
    const syncTheme = () => {
      const cls = document.body.className
      if (cls.includes('theme-pink')) setBodyTheme('theme-pink')
      else if (cls.includes('theme-green')) setBodyTheme('theme-green')
      else if (cls.includes('theme-red')) setBodyTheme('theme-red')
    }
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onRegister = (e: Event) => {
      const entry = (e as CustomEvent<TaskbarEntry>).detail
      setItems((prev) => {
        const exists = prev.find((i) => i.id === entry.id)
        if (exists) {
          return prev.map((i) => (i.id === entry.id ? { ...i, ...entry } : i))
        }
        return [...prev, entry]
      })
    }

    const onUnregister = (e: Event) => {
      const { id } = (e as CustomEvent<{ id: string }>).detail
      setItems((prev) => prev.filter((i) => i.id !== id))
      setFocusedId((prev) => (prev === id ? null : prev))
    }

    const onStateChange = (e: Event) => {
      const { id, state } = (
        e as CustomEvent<{ id: string; state: PopupWindowState }>
      ).detail
      if (state === 'closed') {
        setItems((prev) => prev.filter((i) => i.id !== id))
        setFocusedId((prev) => (prev === id ? null : prev))
        return
      }
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, state } : i))
      )
    }

    const onFocus = (e: Event) => {
      const { id } = (e as CustomEvent<{ id: string | null }>).detail
      setFocusedId(id)
    }

    window.addEventListener('popup:register', onRegister)
    window.addEventListener('popup:unregister', onUnregister)
    window.addEventListener('popup:stateChange', onStateChange)
    window.addEventListener('popup:focus', onFocus)

    window.dispatchEvent(new CustomEvent('popup:requestAll'))

    return () => {
      window.removeEventListener('popup:register', onRegister)
      window.removeEventListener('popup:unregister', onUnregister)
      window.removeEventListener('popup:stateChange', onStateChange)
      window.removeEventListener('popup:focus', onFocus)
    }
  }, [])

  function handleClick(item: TaskbarEntry) {
    if (item.state === 'open' && focusedId === item.id) {
      dispatchMinimizePopup(item.id)
    } else {
      dispatchOpenPopup(item.id)
    }
  }

  function handleTaskbarContextMenu(e: React.MouseEvent, item: TaskbarEntry) {
    e.preventDefault()
    e.stopPropagation()
    dispatchOpenContextMenu({
      x: e.clientX,
      y: e.clientY,
      targetType: 'taskbar',
      popupId: item.id,
      title: item.title,
      iconSrc: item.iconSrc,
      unclosable: item.unclosable,
      state: item.state,
    })
  }

  function handleLogoClick(e: React.MouseEvent) {
    e.stopPropagation()
    dispatchOpenContextMenu({
      x: 8,
      y: Math.max(8, window.innerHeight - 240),
      targetType: 'desktop',
    })
  }

  const variantClass = getTaskbarVariantClass(variant)
  const logoClass =
    variant === 'influence'
      ? 'taskbarlogo influence mlg'
      : variant === 'interests'
        ? 'taskbarlogo interests s2010'
        : variant === 'home'
          ? 'taskbarlogo drain'
          : 'taskbarlogo'

  return (
    <div
      id="taskbar"
      className={`taskbar ${variantClass}`}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest('.taskbarItem')) return
        e.preventDefault()
        dispatchOpenContextMenu({
          x: e.clientX,
          y: e.clientY,
          targetType: 'desktop',
        })
      }}
    >
      {variant === 'interests' && (
        <div
          className="taskbar-theme-layers"
          aria-hidden="true"
        >
          <div
            className={`taskbar-theme-layer layer-red${bodyTheme === 'theme-red' ? ' active' : ''}`}
          />
          <div
            className={`taskbar-theme-layer layer-pink${bodyTheme === 'theme-pink' ? ' active' : ''}`}
          />
          <div
            className={`taskbar-theme-layer layer-green${bodyTheme === 'theme-green' ? ' active' : ''}`}
          />
        </div>
      )}
      {variant === 'interests' ? (
        <span
          className={`${logoClass} taskbarlogo-stack`}
          title="Desktop menu"
          onClick={handleLogoClick}
        >
          <img
            className={`taskbarlogo-img base${bodyTheme === 'theme-red' ? ' active' : ''}`}
            src={interestsRedLogoImg}
            width={146}
            height={46}
            alt="taskbar logo"
            draggable={false}
          />
          <img
            className={`taskbarlogo-img overlay${bodyTheme === 'theme-pink' ? ' active' : ''}`}
            src={interestsPinkLogoImg}
            width={146}
            height={46}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          <img
            className={`taskbarlogo-img overlay${bodyTheme === 'theme-green' ? ' active' : ''}`}
            src={interestsGreenLogoImg}
            width={146}
            height={46}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
        </span>
      ) : (
        <img
          className={logoClass}
          src={getTaskbarLogo(variant, bodyTheme)}
          width={146}
          height={46}
          alt="taskbar logo"
          title="Desktop menu"
          onClick={handleLogoClick}
        />
      )}
      <div className="taskbarItems">
        {items.map((item) => {
          const isActive = item.state === 'open' && focusedId === item.id
          const isMinimized = item.state === 'minimized'
          return (
            <div
              key={item.id}
              className={`taskbarItem${isActive ? ' active' : ''}${isMinimized ? ' minimized' : ''}`}
              onClick={() => handleClick(item)}
              onContextMenu={(e) => handleTaskbarContextMenu(e, item)}
            >
              <img
                src={item.iconSrc}
                width={18}
                height={18}
                alt=""
                className="taskbarIcon"
              />
              <span>{item.title}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
