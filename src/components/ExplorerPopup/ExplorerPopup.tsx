import { useEffect, useRef } from 'react'
import Popup from '../Popup/Popup'
import myComputerImg from '../../assets/images/icons/My Computer/My Computer_32x32.webp'
import internetHeartsImg from '../../assets/images/icons/Internet Hearts/Internet Hearts_32x32.webp'
import pictureViewerImg from '../../assets/images/icons/Windows Picture and Fax Viewer/Windows Picture and Fax Viewer_32x32.webp'
import faxImg from '../../assets/images/icons/Fax Sender Information/Fax Sender Information_32x32.webp'
import xpsImg from '../../assets/images/icons/XPS Viewer/XPS Viewer_32x32.webp'
import explorerIcon from '../../assets/images/icons/Explorer/Explorer_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import backgroundMainImg from '../../assets/images/background_main/background_main_original.webp'
import backgroundInterestsImg from '../../assets/images/background_interests/background_interests.webp'
import backgroundInfluenceImg from '../../assets/images/fuckassbackgroundimage/fuckassbackgroundimage.webp'
import { Link, useLocation } from 'react-router-dom'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'
import { dispatchOpenPopup } from '../../lib/windowEvents'
import { prefetchImageOnce } from '../../lib/loadStages'
import {
  defaultPoster,
  homePoster,
  influencePoster,
  interestsPoster,
} from '../../lib/videoPosters'

import './explorerPopup.css'

type Props = {
  variant: PageVariant
}

const ROUTE_PREFETCH_ASSETS: Record<string, string[]> = {
  '/': [backgroundMainImg, homePoster],
  '/interests': [backgroundInterestsImg, interestsPoster],
  '/pictures': [backgroundInterestsImg, defaultPoster],
  '/influence': [backgroundInfluenceImg, influencePoster],
  '/donations': [defaultPoster],
}

export default function ExplorerPopup({ variant }: Props) {
  const { pathname } = useLocation()
  const hoverTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current)
      }
    }
  }, [])

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path)

  const handleOpenMain = () => {
    setTimeout(() => dispatchOpenPopup('kvvzxyzpopup'), 0)
  }

  const scheduleHoverPrefetch = (path: string) => {
    if (isActive(path)) return
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
    }
    // 65ms hover-intent so sweeping across all 5 links never fires a burst of requests
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null
      const assets = ROUTE_PREFETCH_ASSETS[path]
      if (!assets) return
      for (const url of assets) {
        void prefetchImageOnce(url)
      }
    }, 65)
  }

  const cancelHoverPrefetch = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
  }

  const linkHoverProps = (path: string) => ({
    onPointerEnter: () => scheduleHoverPrefetch(path),
    onPointerLeave: cancelHoverPrefetch,
    onFocus: () => scheduleHoverPrefetch(path),
    onBlur: cancelHoverPrefetch,
  })

  return (
    <Popup
      id="explorer"
      title="explorer"
      iconSrc={explorerIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      defaultPos={{ bottom: '65.5%', left: '4.2%', width: '175px', height: '210px' }}
    >
      <div className="explorer-content">
        <div className="explorer-row">
          <img
            src={myComputerImg}
            width={18}
            height={18}
            alt="home icon"
          />
          <Link
            className="coral"
            to="/"
            onClick={handleOpenMain}
            {...linkHoverProps('/')}
          >
            home
          </Link>
          {isActive('/') && <span className="star">*</span>}
        </div>
        <div className="explorer-row">
          <img
            src={internetHeartsImg}
            width={18}
            height={18}
            alt="interests icon"
          />
          <Link
            className="coral"
            to="/interests"
            onClick={handleOpenMain}
            {...linkHoverProps('/interests')}
          >
            interests
          </Link>
          {isActive('/interests') && <span className="star">*</span>}
        </div>
        <div className="explorer-row">
          <img
            src={pictureViewerImg}
            width={18}
            height={18}
            alt="pictures icon"
          />
          <Link
            className="coral"
            to="/pictures"
            onClick={handleOpenMain}
            {...linkHoverProps('/pictures')}
          >
            pictures
          </Link>
          {isActive('/pictures') && <span className="star">*</span>}
        </div>
        <div className="explorer-row">
          <img
            src={faxImg}
            width={18}
            height={18}
            alt="influence icon"
          />
          <Link
            className="coral"
            to="/influence"
            onClick={handleOpenMain}
            {...linkHoverProps('/influence')}
          >
            influence
          </Link>
          {isActive('/influence') && <span className="star">*</span>}
        </div>
        <div className="explorer-row">
          <img
            src={xpsImg}
            width={18}
            height={18}
            alt="donations icon"
          />
          <Link
            className="coral"
            to="/donations"
            onClick={handleOpenMain}
            {...linkHoverProps('/donations')}
          >
            donations
          </Link>
          {isActive('/donations') && <span className="star">*</span>}
        </div>
      </div>
    </Popup>
  )
}
