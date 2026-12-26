import { useEffect, useRef, useState } from 'react'
import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import criticalIcon from '../../assets/images/icons/Critical/Critical_64x64.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import {
  dispatchClosePopup,
  dispatchMinimizePopup,
  dispatchResetPopup,
} from '../../lib/windowEvents'
import { playSound } from '../../lib/sounds'

import './actionDenied.css'

type Props = {
  variant: PageVariant
  initialOpen?: boolean
}

export default function ActionDenied({ variant, initialOpen = false }: Props) {
  const [open, setOpen] = useState(initialOpen)
  const [shakeTick, setShakeTick] = useState(initialOpen ? 1 : 0)
  const okBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    window.displayActionDenied = () => {
      playSound('error')
      setOpen(true)
      setShakeTick((n) => n + 1)
    }

    window.closePopup = (popupId: string) => dispatchClosePopup(popupId)
    window.minimizePopup = (popupId: string) => dispatchMinimizePopup(popupId)
    window.resetPopup = (popupId: string) => dispatchResetPopup(popupId)
  }, [])

  useEffect(() => {
    if (!open) return
    okBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault()
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, shakeTick])

  if (!open) return null

  const variantClass = getPopupVariantClass(variant)

  return (
    <div
      id="actionDeniedMessage"
      className="action-denied-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="actionDeniedTitle"
      aria-describedby="actionDeniedBody"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          playSound('error')
          setShakeTick((n) => n + 1)
        }
      }}
    >
      <div
        key={shakeTick}
        className={`action-denied-dialog ${variantClass}`}
      >
        <div className={`popupHeader action-denied-header ${variantClass}`}>
          <div className="popupHeaderLeft">
            <img
              className="popupIcon"
              src={criticalIcon}
              alt=""
              draggable={false}
            />
            <span
              id="actionDeniedTitle"
              className="popupHeaderTitle"
            >
              Access Denied
            </span>
          </div>
          <div className="popupHeaderControls">
            <button
              type="button"
              className="popupWinBtn popupCloseBtn"
              onClick={() => setOpen(false)}
              title="Close"
              aria-label="Close"
            >
              <img
                className="closeButton"
                src={exitImg}
                alt="close"
                draggable={false}
              />
            </button>
          </div>
        </div>

        <div className="action-denied-body">
          <img
            className="action-denied-icon"
            src={criticalIcon}
            alt="error"
            draggable={false}
          />
          <div
            id="actionDeniedBody"
            className="action-denied-copy"
          >
            <div className="action-denied-heading">Access is denied.</div>
            <div className="action-denied-sub">
              You do not have permission to close this window.
            </div>
          </div>
        </div>

        <div className="action-denied-footer">
          <button
            ref={okBtnRef}
            type="button"
            className="action-denied-ok"
            onClick={() => setOpen(false)}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}
