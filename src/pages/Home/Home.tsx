import { useEffect, useRef } from 'react'
import Popup from '../../components/Popup/Popup'
import { useColorThiefContainer } from '../../lib/useColorThiefGlow'
import { markHeroReady } from '../../lib/loadStages'
import myComputerImg from '../../assets/images/icons/My Computer/My Computer_32x32.webp'
import backgroundMainImg from '../../assets/images/background_main/background_main_original.webp'
import pidgeonGif from '../../assets/images/pidgeon.webp'
import fckedupmeImg from '../../assets/images/fckedupme/fckedupme_128x128.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'

function MainPopup() {
  const welcomeRef = useRef<HTMLSpanElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const heroBgRef = useRef<HTMLImageElement>(null)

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

  return (
    <Popup
      id="kvvzxyzpopup"
      title="home"
      iconSrc={myComputerImg}
      exitSrc={exitImg}
      className="home drain"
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
            src={backgroundMainImg}
            width={736}
            height={552}
            fetchPriority="high"
            decoding="sync"
            onLoad={markHeroReady}
            onError={markHeroReady}
            alt="home popup background"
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
            id="welcomeText"
            className="typewriter-heading"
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
        <div className="main">
          <b>
            <h2>about:</h2>
            <p>
              {"> this is kvvzie's website"}
              <br />
              {'> the website was made to be displayed on 1440p monitors'}
              <br />
              {
                "> the website is running on raspberry pi 5 8gb right next to my bed so please don't ddos it, it has a fan and i want to sleep"
              }
              <br />
              {
                '> please allow for playing videos and music in your browser for full experience'
              }
              <br />
              {
                '> almost all of the music playing on the website is copyrighted so i recommend muting the music while recording'
              }
              <br />
              {
                '> im soo fucking good at fixing my fucked up code 1 year after i wrote it'
              }
              <br />
              {'> if u find a major bug please report it in the chat box'}
              <br />
              {
                '> only this page is finished but still most are like 30% finished so u can still look at them'
              }
              <br />
              {
                '> there is a changelog at kvvz.xyz/changelog.txt i was to lazy to make a seperate webpage'
              }
              <br />
              {'> im not a KanYe fan anymore i just didnt have the time to change the music on the website'}
            </p>
            <div className="emojis">ヾ(≧▽≦*)o</div>
            <br />
            <br />
            <img
              className="image-with-glow"
              src={fckedupmeImg}
              width={150}
              height={150}
              loading="lazy"
              decoding="async"
              alt="a picture of me laying in bed with a guitar and stickers"
              crossOrigin="anonymous"
            />
          </b>
        </div>
      </div>
    </Popup>
  )
}

export default function Home() {
  return <MainPopup />
}
