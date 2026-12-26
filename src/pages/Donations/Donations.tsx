import { useEffect, useRef, useState } from 'react'
import Popup from '../../components/Popup/Popup'
import { markHeroReady } from '../../lib/loadStages'
import xpsIcon from '../../assets/images/icons/XPS Viewer/XPS Viewer_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import pidgeonGif from '../../assets/images/pidgeon.webp'

import './donations.css'

interface DonationEntry {
  donator: string
  message: string
  sum: number
}

export default function Donations() {
  const welcomeRef = useRef<HTMLSpanElement>(null)
  const [donations, setDonations] = useState<DonationEntry[]>([])

  useEffect(() => {
    markHeroReady()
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
      } else {
        clearInterval(timer)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetch('/plsdonate.txt', { cache: 'no-store' })
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        const parsed = text
          .trim()
          .split('\n')
          .map((line) => {
            const messageMatch = line.match(/message="([^"]*)"/)
            const donatorMatch = line.match(/donator="([^"]*)"/)
            const sumMatch = line.match(/sum="([^"]*)"/)
            if (messageMatch && donatorMatch && sumMatch) {
              return {
                message: messageMatch[1],
                donator: donatorMatch[1],
                sum: parseFloat(sumMatch[1]),
              }
            }
            return null
          })
          .filter((entry): entry is DonationEntry => entry !== null)
          .sort((a, b) => b.sum - a.sum)

        setDonations(parsed)
      })
      .catch(() => {})
  }, [])

  return (
    <Popup
      id="kvvzxyzpopup"
      title="donations"
      iconSrc={xpsIcon}
      exitSrc={exitImg}
      unclosable
      nonScalable
      defaultPos={{
        bottom: '-33.2%',
        left: '50%',
        width: '63.75%',
        height: '85%',
      }}
      backdrop={
        <div className="popup-background-container dark-backdrop">
          <video
            className="popup-background"
            autoPlay
            muted
            loop
            playsInline
            src="/videos/backgroundmain.mp4"
          />
        </div>
      }
    >
      <div className="popupContent">
        <div>
          <a
            href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
            target="_blank"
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

        <div className="fishy donations-wrapper">
          <div className="donations-heading rainbow-text">Donations</div>
          <div className="leaderboard-scroll">
            <table id="leaderboard">
              <thead>
                <tr>
                  <th>Donator</th>
                  <th>Message</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((donation, index) => {
                  const rankClass =
                    index === 0
                      ? 'rainbow-text'
                      : index === 1
                        ? 'second-text-2'
                        : index === 2
                          ? 'third-text-3'
                          : ''
                  return (
                    <tr key={`${donation.donator}-${index}`}>
                      <td className={rankClass}>{donation.donator}</td>
                      <td className={rankClass}>{donation.message}</td>
                      <td className={rankClass}>{donation.sum} robux</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Popup>
  )
}
