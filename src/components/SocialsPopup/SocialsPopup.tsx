import Popup from '../Popup/Popup'
import connectionIcon from '../../assets/images/icons/Connection Status/Connection Status_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import instagramImg from '../../assets/images/icons/instagram/instagram_32x32.webp'
import youtubeImg from '../../assets/images/icons/youtube/youtube_32x32.webp'
import twitchImg from '../../assets/images/icons/twitch/twitch_32x32.webp'
import blueskyImg from '../../assets/images/icons/bluesky/bluesky_32x32.webp'
import twitterImg from '../../assets/images/icons/twitter/twitter_32x32.webp'
import githubImg from '../../assets/images/icons/github/github_32x32.webp'

import type { PageVariant } from '../../types/variant'
import { getPopupVariantClass } from '../../lib/variantClasses'

import './socialsPopup.css'

type Props = {
  variant: PageVariant
}

export default function SocialsPopup({ variant }: Props) {
  return (
    <Popup
      id="socials"
      title="socials"
      iconSrc={connectionIcon}
      exitSrc={exitImg}
      className={getPopupVariantClass(variant)}
      nonScalable
      defaultPos={{ bottom: '70%', left: '90%', width: '158px', height: '200px' }}
    >
      <div style={{ padding: 5 }}>
        <div className="popup-row">
          <img
            src={instagramImg}
            width={18}
            height={18}
            alt="instagram logo"
          />
          <a
            className="instagram"
            style={{ textDecoration: 'wavy underline', color: 'rgb(223,155,54)' }}
            href="https://www.instagram.com/wielkikutasbobra"
            rel="noopener noreferrer"
          >
            instagram
          </a>
        </div>
        <div className="popup-row">
          <img
            src={youtubeImg}
            width={18}
            height={18}
            alt="youtube logo"
          />
          <a
            className="youtube"
            style={{ textDecoration: 'wavy underline', color: 'red' }}
            href="https://www.youtube.com/@kvvzzz"
            rel="noopener noreferrer"
          >
            youtube
          </a>
        </div>
        <div className="popup-row">
          <img
            src={twitchImg}
            width={18}
            height={18}
            alt="twitch logo"
          />
          <a
            className="twitch"
            style={{ textDecoration: 'wavy underline', color: 'rebeccaPurple' }}
            href="https://www.twitch.tv/kvvzie"
            rel="noopener noreferrer"
          >
            twitch
          </a>
        </div>
        <div className="popup-row">
          <img
            src={blueskyImg}
            width={18}
            height={18}
            alt="bluesky logo"
          />
          <a
            className="bluesky"
            style={{ textDecoration: 'wavy underline', color: 'rgb(41, 115, 212)' }}
            href="https://bsky.app/profile/kvvz.xyz"
            rel="noopener noreferrer"
          >
            bluesky
          </a>
        </div>
        <div className="popup-row">
          <img
            src={twitterImg}
            width={18}
            height={18}
            alt="twitter logo"
          />
          <a
            className="twitter"
            style={{ textDecoration: 'wavy underline', color: 'rgb(11, 7, 212)' }}
            href="https://x.com/kvvzie"
            rel="noopener noreferrer"
          >
            twitter
          </a>
        </div>
        <div className="popup-row">
          <img
            src={githubImg}
            width={18}
            height={18}
            alt="github logo"
          />
          <a
            className="github"
            style={{ textDecoration: 'wavy underline', color: 'rgb(32, 32, 32)' }}
            href="https://github.com/kvvzie"
            rel="noopener noreferrer"
          >
            github
          </a>
        </div>
      </div>
    </Popup>
  )
}
