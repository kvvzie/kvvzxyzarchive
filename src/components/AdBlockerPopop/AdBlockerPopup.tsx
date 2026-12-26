import Popup from '../Popup/Popup'
import lockIcon from '../../assets/images/icons/Lock/Lock_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import volumeAltIcon from '../../assets/images/icons/Volume Alt/Volume Alt_32x32.webp'
import muteIcon from '../../assets/images/icons/Mute/Mute_32x32.webp'

import adBlockOnImg from '../../assets/images/icons/Lockg/Lockg.webp'
import adBlockOffImg from '../../assets/images/icons/Lock Openg/Lock Openg.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import { playSound } from '../../lib/sounds'

import './adBlockerPopup.css'

type Props = {
  variant: PageVariant
  enabled: boolean
  soundEnabled: boolean
  adsBlocked: number
  onToggle: () => void
  onToggleSound: () => void
}

export default function AdBlockerPopup({
  variant,
  enabled,
  soundEnabled,
  adsBlocked,
  onToggle,
  onToggleSound,
}: Props) {
  return (
    <Popup
      id="adBlocker"
      title="adBlocker"
      iconSrc={lockIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      unclosable
      nonScalable
      defaultPos={{
        top: '36.5%',
        left: '7%',
        width: '200px',
        height: '275px',
      }}
    >
      <div className="adBlocker-container">
        <div className="adBlocker-body">
          <img
            className="adBlockButton"
            src={enabled ? adBlockOnImg : adBlockOffImg}
            width={64}
            height={64}
            alt={enabled ? 'Disable adblock' : 'Enable adblock'}
            onClick={() => {
              playSound('windowClose')
              onToggle()
            }}
          />
          <p className="adBlocker-count">
            ads blocked: <span>{adsBlocked}</span>
          </p>
        </div>

        <button
          type="button"
          className={`adBlocker-sfx-icon${soundEnabled ? '' : ' muted'}`}
          onClick={onToggleSound}
          title={
            soundEnabled
              ? 'Ad-blocked sound: ON (click to mute)'
              : 'Ad-blocked sound: OFF (click to unmute)'
          }
          aria-label={
            soundEnabled ? 'Mute ad-blocked sound' : 'Unmute ad-blocked sound'
          }
        >
          <img
            src={soundEnabled ? volumeAltIcon : muteIcon}
            width={20}
            height={20}
            alt=""
            draggable={false}
          />
        </button>
      </div>
    </Popup>
  )
}
