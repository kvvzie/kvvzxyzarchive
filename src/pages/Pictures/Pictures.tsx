import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Popup from '../../components/Popup/Popup'
import { useColorThiefContainer } from '../../lib/useColorThiefGlow'
import { playSound } from '../../lib/sounds'
import { markHeroReady } from '../../lib/loadStages'
import picturesIcon from '../../assets/images/icons/Windows Picture and Fax Viewer/Windows Picture and Fax Viewer_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import bgImg from '../../assets/images/background_interests/background_interests.webp'
import pidgeonGif from '../../assets/images/pidgeon.webp'

// gang
import gang1 from '../../assets/images/gang1/gang1_512.webp'
import gang2 from '../../assets/images/gang2/gang2_512.webp'
import gang3 from '../../assets/images/gang3/gang3_512.webp'
import gang4 from '../../assets/images/gang4/gang4_512.webp'
import gang5 from '../../assets/images/gang5/gang5_512.webp'

// me
import me1 from '../../assets/images/me/me_512.webp'
import me2 from '../../assets/images/me2/me2_512.webp'
import me3 from '../../assets/images/me3/me3_512.webp'
import me4 from '../../assets/images/me4/me4_512.webp'
import me5 from '../../assets/images/me5/me5_512.webp'

// kitties
import kitty0 from '../../assets/images/kitty/kitty_128x128.webp'
import kitty1 from '../../assets/images/kitty1/kitty1.webp'
import kitty2 from '../../assets/images/kitty2/kitty2_128x128.webp'
import kitty3 from '../../assets/images/kitty3/kitty3.webp'
import kitty4 from '../../assets/images/kitty4/kitty4.webp'
import kitty5 from '../../assets/images/kitty5/kitty5.webp'
import kitty6 from '../../assets/images/kitty6/kitty6.webp'
import kitty7 from '../../assets/images/kitty7/kitty7.webp'
import kitty8 from '../../assets/images/kitty8/kitty8.webp'
import kitty9 from '../../assets/images/kitty9/kitty9.webp'
import kitty10 from '../../assets/images/kitty10/kitty10.webp'
import kitty11 from '../../assets/images/kitty11/kitty11.webp'

const gang = [
  { src: gang1, href: 'https://www.instagram.com/macius8_/', label: '@macius8_' },
  {
    src: gang2,
    href: 'https://www.instagram.com/j3xy_.3kkk/',
    label: '@j3xy_.3kkk',
  },
  {
    src: gang3,
    href: 'https://www.instagram.com/majkaa.777/',
    label: '@majkaa.777',
  },
  {
    src: gang4,
    href: 'https://www.instagram.com/wielkikutasbobra/',
    label: '@wielkikutasbobra',
  },
  { src: gang5, href: 'https://www.instagram.com/fi3i1_/', label: '@fi3i1_' },
]

const meImgs = [me1, me2, me3, me4, me5]
const kittyRow1 = [kitty0, kitty1, kitty2, kitty3, kitty4, kitty5]
const kittyRow2 = [kitty6, kitty7, kitty8, kitty9, kitty10, kitty11]

export default function Pictures() {
  const welcomeRef = useRef<HTMLSpanElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const heroBgRef = useRef<HTMLImageElement>(null)
  const cdsClicksRef = useRef(0)
  const navigate = useNavigate()

  useColorThiefContainer(contentRef)

  useEffect(() => {
    if (heroBgRef.current?.complete) markHeroReady()
  }, [])

  useEffect(() => {
    const el = welcomeRef.current
    if (!el) return
    const text = 'welcome on kvvz.xyz'
    el.textContent = ''
    let i = 0
    const timer = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i]
        i++
      } else clearInterval(timer)
    }, 100)
    return () => clearInterval(timer)
  }, [])

  function handleSecretCdsClick() {
    cdsClicksRef.current += 1
    if (cdsClicksRef.current >= 3) {
      cdsClicksRef.current = 0
      playSound('easterEgg')
      navigate('/cds')
    }
  }

  return (
    <div className="container">
      <Popup
        id="kvvzxyzpopup"
        title="pictures"
        iconSrc={picturesIcon}
        exitSrc={exitImg}
        className="scrollable"
        nonScalable
        defaultPos={{
          bottom: '-33.2%',
          left: '50%',
          width: '63.75%',
          height: '85%',
        }}
        backdrop={
          <div className="popup-background-container">
            <img
              ref={heroBgRef}
              className="popup-background-img"
              src={bgImg}
              width={580}
              height={2200}
              fetchPriority="high"
              decoding="sync"
              onLoad={markHeroReady}
              onError={markHeroReady}
              alt="pictures popup background"
            />
          </div>
        }
      >
        <div
          ref={contentRef}
          className="popupContent"
        >
          <div>
            <a
              href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              rel="noopener noreferrer"
            >
              <img
                className="sitelogo"
                src={pidgeonGif}
                width={275}
                height={125}
                decoding="async"
                alt="spinning pidgeon gif"
              />
            </a>
            <h1
              className="lime typewriter-heading"
              aria-label="welcome on kvvz.xyz"
            >
              <span
                className="typewriter-reserve"
                aria-hidden="true"
              >
                welcome on kvvz.xyz
              </span>
              <span
                ref={welcomeRef}
                className="typewriter-live"
                aria-hidden="true"
              />
            </h1>
            <br />
          </div>

          <div className="lime">
            all the pictures on this site are like 1 year old
          </div>
          <div className="lime">gang (。・ω・。)</div>

          <div className="main">
            {gang.map(({ src, href, label }) => (
              <div
                key={label}
                className="image-container-link"
              >
                <img
                  className="image-with-glow"
                  src={src}
                  width={250}
                  height={250}
                  loading="lazy"
                  decoding="async"
                  alt={label}
                  crossOrigin="anonymous"
                />
                <span className="hover-text-link">
                  <a
                    className="white"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {label}
                  </a>
                </span>
              </div>
            ))}
          </div>

          <br />
          <div className="lime">me ◑﹏◐</div>
          <div className="lime">
            {meImgs.map((src, i) => (
              <img
                key={i}
                className="image-with-glow"
                src={src}
                width={250}
                height={250}
                loading="lazy"
                decoding="async"
                alt={`me ${i + 1}`}
                crossOrigin="anonymous"
              />
            ))}
          </div>

          <br />
          <div className="lime">kitties :3</div>
          <div className="lime">
            {kittyRow1.map((src, i) => (
              <img
                key={i}
                className="image-with-glow"
                src={src}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                alt={`kitty ${i + 1}`}
                crossOrigin="anonymous"
              />
            ))}
          </div>
          <div className="lime">
            {kittyRow2.map((src, i) => (
              <img
                key={i}
                id={i === 1 ? 'cds' : undefined}
                onClick={i === 1 ? handleSecretCdsClick : undefined}
                className="image-with-glow"
                src={src}
                width={200}
                height={200}
                loading="lazy"
                decoding="async"
                alt={`kitty ${i + 7}`}
                crossOrigin="anonymous"
              />
            ))}
          </div>
        </div>
      </Popup>
    </div>
  )
}
