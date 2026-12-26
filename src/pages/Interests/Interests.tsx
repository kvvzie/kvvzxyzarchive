import { useEffect, useRef } from 'react'
import Popup from '../../components/Popup/Popup'
import { markHeroReady } from '../../lib/loadStages'
import internetHeartsImg from '../../assets/images/icons/Internet Hearts/Internet Hearts_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import backgroundInterestsImg from '../../assets/images/background_interests/background_interests.webp'
import dseditImg from '../../assets/images/coolafdsedit/coolafdsedit_640x480.webp'
import limitlessCover from '../../assets/images/limitlesspotential cover/limitlesspotential cover_490x490.webp'
import shineCover from '../../assets/images/shinecover/shinecover_490x490.webp'
import wiieditImg from '../../assets/images/coolafwiiedit/coolafwiiedit_640x480.webp'
import mikrofalaeditImg from '../../assets/images/coolafmikrofalaedit/coolafmikrofalaedit_640x480.webp'
import workinprogressGif from '../../assets/images/workinprogress.gif'

export default function Interests() {
  const heroBgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (heroBgRef.current?.complete) markHeroReady()
  }, [])

  useEffect(() => {
    let activeTheme = 'red'

    let rootEl: HTMLElement | null = null
    let rafId: number | null = null

    const resolveActiveTheme = () => {
      rafId = null
      if (!rootEl) return
      const sections = rootEl.querySelectorAll<HTMLElement>('.section[data-theme]')
      if (!sections.length) return

      const rootRect = rootEl.getBoundingClientRect()
      const probeY = rootRect.top + rootRect.height * 0.45

      let chosen: string | null = null
      let bestDist = Infinity

      sections.forEach((section) => {
        const theme = section.getAttribute('data-theme')
        if (!theme) return
        const rect = section.getBoundingClientRect()
        if (rect.top <= probeY && rect.bottom >= probeY) {
          chosen = theme
          bestDist = -1
          return
        }
        if (bestDist < 0) return
        const centerY = (rect.top + rect.bottom) * 0.5
        const dist = Math.abs(centerY - probeY)
        if (dist < bestDist) {
          bestDist = dist
          chosen = theme
        }
      })

      if (chosen && chosen !== activeTheme) {
        activeTheme = chosen
        document.body.classList.remove('theme-red', 'theme-pink', 'theme-green')
        document.body.classList.add(`theme-${chosen}`)
      }
    }

    const scheduleResolve = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(resolveActiveTheme)
    }

    // wait for Popup DOM mount before attaching passive scroll resolver
    const timeout = window.setTimeout(() => {
      rootEl = document.querySelector<HTMLElement>(
        '.popupContent.interests-scroll'
      )
      if (!rootEl) return
      rootEl.addEventListener('scroll', scheduleResolve, { passive: true })
      window.addEventListener('resize', scheduleResolve, { passive: true })
      resolveActiveTheme()
    }, 50)

    return () => {
      window.clearTimeout(timeout)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      rootEl?.removeEventListener('scroll', scheduleResolve)
      window.removeEventListener('resize', scheduleResolve)
    }
  }, [])

  return (
    <Popup
      id="kvvzxyzpopup"
      title="interests"
      iconSrc={internetHeartsImg}
      exitSrc={exitImg}
      className="interests s2010"
      nonScalable
      defaultPos={{
        bottom: '-33.2%',
        left: '50%',
        width: '63.75%',
        height: '85%',
      }}
    >
      <div className="popupContent interests interests-scroll scrollble">
        <div className="scrollble-inner">
        <div className="popup-background-container interests scrollble">
          <img
            ref={heroBgRef}
            className="popup-background-img interests scrollble"
            src={backgroundInterestsImg}
            width={580}
            height={2200}
            fetchPriority="high"
            decoding="sync"
            onLoad={markHeroReady}
            onError={markHeroReady}
            alt="interests popup background image"
          />
        </div>

        <div
          className="section"
          data-theme="red"
          style={{ height: '130vh' }}
        >
          <div
            className="segment"
            style={{ gridTemplateColumns: '1.1fr 0.9fr' }}
          >
            <div className="text">
              for more than a year now im intrested in "older consoles" mostly 6-7
              gen of consoles and currently thinking about buying a ps2 but for now i
              only own 2 game consoles one of which is my nintendo ds lite which i
              own for like a year now i really enjoy it maybe not so much rn but when
              i first got it i was really into it, i bought it for like (it took me
              10 minutes to figure it out cause my sim is fcked up but its) 250PLN
              translates to 67 dollars its in very good condition like almost
              perfect. i of course have an r4 card but i still have some physical
              games like mario kart, some shit ones like scrabble crossword and
              carnival and one pretty cool one thats japanese "game&watch collection"
              which i got for like 10 dollars. my favorite game is kirby super stars
              ultra its soo fucking good its probably one of the best games i have
              played fun wise i really enjoyed it. heres some pics of the ds, now
              when i look at it ts looks weird cause ds is light blue and the
              background is red i should put it in the pink section or im just gonna
              edit the pic to make it fit here (ended up with a cool frame (☆▽☆)).
            </div>
            <div className="picture">
              <img
                className="img"
                src={dseditImg}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                alt="picture of my ds lite"
              />
            </div>
          </div>

          <div
            className="segment"
            style={{ gridTemplateColumns: '0.95fr 1.05fr' }}
          >
            <div className="picture">
              <img
                className="img"
                src={wiieditImg}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                alt="picture of my wii"
              />
            </div>
            <div className="text">
              i mentioned that i own 2 video games consoles but didnt say anything
              about the second one and its also from the seventh generation and its
              nintendo wii!!! at first i didnt plan on buying the wii because i
              actually wanted to buy the xbox 360 but i decided not to so i could
              avoid the soldering iron i knew that if i buy the xbox and decide to
              mod it i could fuck up the console by some mistake, so decided to go
              with the wii cause its way easier to mod and i really like the remotes.
              i only own one physical wii game and its super smash bros. brawl i
              bought it for 10 bucks for using it with the ssbb ultimate mod but i
              forgot to look at the version of the game and bought the pal one not
              the ntsc one so the mod didnt even work for me. but ssbb is not my
              favorite its actually the wii sport and wii sport resort i love playing
              these with friends and family its super fun. now im gonna do the
              editing of the picture of the wii i know that the picture is really bad
              i took it at like midnight and didnt use the flash also the camera
              angle is bad but fuck it imma do a dope ass edit of it and we will be
              fine.
            </div>
          </div>

          <div
            className="segment"
            style={{ gridTemplateColumns: '0.87fr 1.13fr' }}
          >
            <div className="text">
              thats the end of talking about the consoles but i still have place on
              this page for another picture so i decided to talk about one of my pc's
              the microwave one u can see it in the picture on the right and in the
              right corner of it there is a small pic of the inside, i know its a
              mess but it was only made for a school project it runs win 10 because
              the screen is some shit from china and it didnt work with linux
              correctly (it was a driver issue) i don't fully remember the specs but
              i think it was 4 gb's of ram 256gb ssd i5 8th or 9th gen not really
              sure the motherboard was from dell optiplex and the power supply was
              some shit that looked like its on every power supply black
              list-style-type i don't even have it at my home rn its still in school
              i left it there it has been like 3 months since i presented so im using
              old pics i didn't really use it. it is just a cool thing that i have
              not really useful but i can now flex that i have a pc in a microwave.
              im writing this after i made the picture and i really like it. i love
              putting random shit on my pictures ( •̀ ω •́ )✧
            </div>
            <div className="picture">
              <img
                className="img"
                src={mikrofalaeditImg}
                width={640}
                height={480}
                loading="lazy"
                decoding="async"
                alt="picture of my microwave pc"
              />
            </div>
          </div>
        </div>

        <div
          className="section"
          data-theme="pink"
          style={{ height: '150vh' }}
        >
          {Array.from({ length: 13 }).map((_, i) => (
            <div key={i}>
              <div
                style={{ fontSize: '50px' }}
                className="lime"
              >
                WORK IN PROGRESS
              </div>
              <img
                src={workinprogressGif}
                width={574}
                height={51}
                loading="lazy"
                decoding="async"
                alt="work in progress gif"
              />
              <br />
            </div>
          ))}
        </div>

        <div
          className="section"
          data-theme="green"
          style={{ height: '150vh' }}
        >
          <div className="text">
            in february of 2026 for maybe like 2 weeks i decided to start making some beats for fun and the ones that i liked i made cover arts based on the vibe of the song and i would post it on soundcloud under one of my aliases sillygwrl
            i came up with that alias like 2 years ago but i never really used it i only had a minecraft account with that username so i decided that creating a new persona for music creation will be a good idea, under that name
            i was free to do anything i wanted cause no one knew it was me so i would express myself more than usual i openly stated that i was trans i wouldn't like go deep into who i am under that name cause i wanted to keep this like mysterious persona
          </div>
          <div
            className="segment"
            style={{ gridTemplateColumns: '0.9fr 1.10fr' }}
          >
            <div className="text">
              i made 2 songs that i was really proud of and actually liked so i will present them here first one is limitless potential with it i really leaned into this video game sounds asthetic i used samples from many diffrent games even stuff like transitions
              are like reverbed as shit and reversed sounds from like portal or gmod shit i had so much fun making this one i would try to keep it short cause i didnt really know how to make like actual songs and melodies that dont sound ultra repetative
              after just a few replays. for the cover of the song i stole shit ton of pictures from pintrest and videgames screenshots and many diffrent shit it was my first time like doing this like content intense collage where u can't even see half of the original stuff
              i really like these type of pictures they are like puzzles u just place things until they look nice together i liked that ofc i put the ascii thingy on top of it but with a big res so its not that noticable. some people acually really liked this song like at least 2 people 
              liked it and that was cool af one guy even put it in his top 24 songs of the year and posted about it on his blog that was cool. i tried promotin the song on tiktok and youtube on yotutube i think it got like 5 views but on tiktok it got even like 100 views which is not bad i think
              idk i dont really know tiktok like that, but sill its cool that people have heard my song ♪ヾ(＞ω＜)ゞ
            </div>
            <div className="picture">
              <img
                className="img"
                src={limitlessCover}
                width={490}
                height={490}
                loading="lazy"
                decoding="async"
                alt="my song 'limitless potential' cover art"
              />
            </div>
          </div>

          <div
            className="segment"
            style={{ gridTemplateColumns: '1.10fr 0.9fr' }}
          >
            <div className="picture">
              <img
                className="img"
                src={shineCover}
                width={490}
                height={490}
                loading="lazy"
                decoding="async"
                alt="my song 'rise&shine' cover art"
              />
            </div>
            <div className="text">
              i posted this song like a week after the first one. personaly this one is like so much better the limitless potential it does have less video games sounds but it still has like video game dialoge from half life and fnaf if im not mistaken, yeah i checkced its from fnaf ultimate custon night orville elephant says now is my time to shine and i used that and ofc gman lines 
              alsop in beetween making the 2 songs i made a kofi profile on which people could buy access to the project files of the song and the artwork for the cover this time i also made the artwork and i delt like the song gave off this like green natural vibe kinda like biotanica type shit but with the amen break sounding kinmda like industrial 
              so i decided to incorporate those thoughts into the cover and made some greeny psychodelic metrix vibe a lil bit stype of thing ofc wit hteh ascii filter and i also really like it i think the cover for limitless is better its cleaner but i also liekm this one a lot. i posted both of the songs on my soundcloud alosi made one song earlier which i dont really like tbh it was kinda experimental
              kinda like very trying to visualize some kind of like war in your brain typo of thingy like wasteland and post everything like idk it was weird also very like ambient but not really and i fucked the mix with some spatial audio shit so its kinda bad but here is a lik to my{' '}
              <a
                className="soundcloud-link"
                href="https://soundcloud.com/sillygwrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                soundcloud
              </a>{' '}
              if u wan to listen to my music
            </div>
          </div>
        </div>
        </div>
      </div>
    </Popup>
  )
}
