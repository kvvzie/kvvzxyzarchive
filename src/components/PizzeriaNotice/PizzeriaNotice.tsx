import { useEffect, useRef, useState } from 'react'
import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import alertIcon32 from '../../assets/images/icons/Alert/Alert_32x32.webp'
import alertIcon64 from '../../assets/images/icons/Alert/Alert_64x64.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

import './pizzeriaNotice.css'

type Props = {
  variant: PageVariant
}

function shouldShowPizzeriaNotice(): boolean {
  if (typeof window === 'undefined') return false
  if (window.location.protocol === 'http:') return true
  try {
    return new URLSearchParams(window.location.search).get('pizzeria') === '1'
  } catch {
    return false
  }
}

export default function PizzeriaNotice({ variant }: Props) {
  const [open, setOpen] = useState(() => shouldShowPizzeriaNotice())
  const okBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    okBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  if (!open) return null

  const variantClass = getPopupVariantClass(variant)
  const httpsUrl = `https://kvvz.xyz${window.location.pathname}`

  return (
    <div
      id="pizzeriaNotice"
      className="pizzeria-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="pizzeriaNoticeTitle"
    >
      <div className={`pizzeria-dialog ${variantClass}`}>
        <div className={`popupHeader pizzeria-header ${variantClass}`}>
          <div className="popupHeaderLeft">
            <img
              className="popupIcon"
              src={alertIcon32}
              alt=""
              draggable={false}
            />
            <span
              id="pizzeriaNoticeTitle"
              className="popupHeaderTitle"
            >
              Uwaga / Notice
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

        <div className="pizzeria-body">
          <img
            className="pizzeria-icon"
            src={alertIcon64}
            alt="warning"
            draggable={false}
          />
          <div className="pizzeria-copy">
            <div className="pizzeria-block">
              <div className="pizzeria-heading">
                To nie jest strona Pizzerii Dominikana w Dobrej czy innej restauracji.
              </div>
              <div className="pizzeria-sub">
                To osobista strona kvvzie, nie zamówisz tu pizzy.
              </div>
            </div>

            <div className="pizzeria-divider" />

            <div className="pizzeria-block">
              <div className="pizzeria-heading">
                This is not the website of Pizzeria Dominikana in Dobra or any other restaurant.
              </div>
              <div className="pizzeria-sub">
                This is kvvzie&apos;s personal website, you can&apos;t order
                pizza here.
              </div>
            </div>
          </div>
        </div>

        <div className="pizzeria-footer">
          <button
            ref={okBtnRef}
            type="button"
            className="pizzeria-btn pizzeria-btn-ok"
            onClick={() => setOpen(false)}
          >
            OK
          </button>
          {window.location.protocol === 'http:' && (
            <a
              href={httpsUrl}
              className="pizzeria-btn pizzeria-btn-https"
            >
              kvvz.xyz (HTTPS)
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
