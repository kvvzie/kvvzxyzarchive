import { Fragment, useEffect, useRef } from 'react'
import Popup from '../../components/Popup/Popup'
import { markHeroReady } from '../../lib/loadStages'
import faxIcon from '../../assets/images/icons/Fax Sender Information/Fax Sender Information_32x32.webp'
import exitImg from '../../assets/images/icons/Exit/Exit_32x32.webp'
import bgImg from '../../assets/images/fuckassbackgroundimage/fuckassbackgroundimage.webp'
import insectpicImg from '../../assets/images/influence/insectpic/insectpic_256x256.webp'
import maphrenImg from '../../assets/images/influence/web_maph_chibi.gif'
import mlekoImg from '../../assets/images/influence/mleko/mleko_64x64.webp'
import ngslumberImg from '../../assets/images/influence/ngslumber/ngslumber.webp'
import f4miImg from '../../assets/images/influence/f4mi/f4mi.webp'
import kanyeImg from '../../assets/images/influence/kanye/kanye.webp'
import sleepDeprivedImg from '../../assets/images/influence/sleepdeprived/sleepdeprived.webp'
import peterImg from '../../assets/images/influence/peaterGriffin/peaterGriffin.webp'
import obamaImg from '../../assets/images/influence/obamna/obamna.webp'
import osamaImg from '../../assets/images/influence/osamabinladen/osamabinladen.webp'
import piplupImg from '../../assets/images/influence/piplup/piplup.webp'
import unaboberImg from '../../assets/images/influence/unabomber/unabomber.webp'
import mjImg from '../../assets/images/influence/michaeljackson/michaeljackson.webp'
import maoImg from '../../assets/images/influence/maozedong/maozedong.webp'
import fujiImg from '../../assets/images/influence/fujimotosan/fujimotosan.webp'
import logitechImg from '../../assets/images/influence/logitechg502/logitechg502.webp'

const sections = [
  {
    heading: 'favorite websites on the internet that i took an instiration from',
    entries: [
      {
        img: insectpicImg,
        text: 'insect.christmas was the main instiration for making this website mostly in early days like a year ago even now big parts of the css are "borrowed" from astrids site and i have to say it. it is the worst css ever written (mine isn\'t better).',
      },
      {
        img: maphrenImg,
        text: 'maphren.neocities.org is one of the coolest websites i have ever seen on the internet it has that cool 2000-10s vibe and the art is magnificent that shit is soo fucking good looking i can just admire creators work. its just really pretty',
      },
      {
        img: mlekoImg,
        text: 'mleko.neocities.org i fuck with this website heavy i discoverd it like 10 min ago but i love the vibe and shit, the layout is kinda minimalistic but in a good way only bad thing is using .png (bad for slow bandwith should use .webp)',
      },
      {
        img: ngslumberImg,
        text: 'nicegirlslumber.neocities.org i was looking for a website to fill up this space and found peak really fuck with the concept like almost only images webiste and its drawn its so good but i hated the random bell noise like wtf was that still cool tho',
      },
    ],
  },
  {
    heading: 'favorite people that work i find cool and shit',
    entries: [
      {
        img: f4miImg,
        text: 'f4mi is a cool person who i mostly know for her youtube carrier i really enjoy her content cause its based around tech from 2000-10s so some really cool shit im a big fan. beacuse of her vids i like the ds, her website: famitown.neocities.org',
      },
      {
        img: kanyeImg,
        text: 'KanYe West (Ye) i know its a weird take rn after he fucking destroyed his own reputation to the ground but most of his work is still fucking good and nothing is gonan change that for me i am not with him on any racist shit but his music fire',
      },
      {
        img: sleepDeprivedImg,
        text: "the entire sleep deprived crew i really like watching their content its one of my favorite's on the internet pretty funny also most of them do somethings beside the sd channel (except apandah rn) really enjoy it, i would recommend watching",
      },
      {
        img: peterImg,
        text: 'Peter Griffin idk i dont really watch family guy but he seems like a pretty cool guy definitely cooler than stewie. i think that stewie is adopted hes to fucking weird why does hes head looks like egg sideways fuck stewie but peter i really fucking cool',
      },
      {
        img: obamaImg,
        text: "Barack Obama the 44th persident of the United States Of America the first black president and he looks like a chill dude, it isn't cool that he bombed a children hospital in Afganistan but thats okay beacuse he's the nobel peace prize winner",
      },
      {
        img: osamaImg,
        text: 'Osama Bin Laden is a freedom fighter / face of global terrorism he did some things bad like 9/11 but in between bombings and mass terrorism he pirated movies, run ds emulators to play Naruto Saikyou Ninja Daikesshuu 3 (Japanese)',
      },
      {
        img: piplupImg,
        text: 'Piplup he was my starter in platinum hes water type i really like him hes blue and looks like a duck he has cool evolutions probably commited some war crimes in 1940s but thats ok cause hes cute enought to not take responsibility',
      },
      {
        img: unaboberImg,
        text: 'Ted Kaczynski (The Unabomber) he was a domestic terrorist, he killed 3 in his mail bombing attacks he targeted people that he thought were advancing technology and destroying the nature i kinda fuck with beacuse he has polish roots',
      },
      {
        img: mjImg,
        text: "Michael Jackson i like his music its very good don't know how did he beacame white when he was black i don't like his nose tho don't know why did he get a nose job his previous nose wasn't bad. back to music thriller was his best album",
      },
      {
        img: maoImg,
        text: 'Mao Zedong was a chinese dictator because of him 60-70 milion people died which is more people killed than hitler but he kinda chill tho good vibes from Mao. he was a communist. i like Xi Jinping more tho he didnt kill 70 mil people yet',
      },
      {
        img: fujiImg,
        text: 'Fujimoto san i fucking love him hes cool as fuck man i wish i was fujimoto1954 and that fucking based redard gang cap so fucking good. man fujimoto is the best person on earth he got drip, bitches and money what else can you want. he won life',
      },
      {
        img: logitechImg,
        text: 'Logitech G502 more the creator of the mouse love that he was like lets make the mouse heavy and allow people to make it heavier with weights i love this mouse and the loose scroll it is the best thing on a mouse ever i love using that bitch',
      },
    ],
  },
]

export default function Influence() {
  const heroBgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (heroBgRef.current?.complete) markHeroReady()
  }, [])

  return (
    <Popup
      id="kvvzxyzpopup"
      title="influence"
      iconSrc={faxIcon}
      exitSrc={exitImg}
      className="influence"
      nonScalable
      defaultPos={{
        bottom: '-33.2%',
        left: '50%',
        width: '63.75%',
        height: '85%',
      }}
    >
      <div className="popupContent influence scrollble">
        <div className="scrollble-inner">
        <div className="popup-background-container influence scrollble">
          <img
            ref={heroBgRef}
            className="popup-background-img influence scrollble"
            src={bgImg}
            width={800}
            height={1700}
            fetchPriority="high"
            decoding="sync"
            onLoad={markHeroReady}
            onError={markHeroReady}
            alt="influence popup background image"
          />
        </div>

        <div className="beforeSection">
          <div className="text">
            <h2>
              this page is just a list of people that i find cool/admire mostly for
              their creations
            </h2>
          </div>
        </div>

        <div className="beforeSection">
          <div className="text">
            <h3>
              favorite websites on the internet that i took an instiration from
            </h3>
          </div>
        </div>

        {Array.from({ length: Math.ceil(sections[0].entries.length / 2) }).map(
          (_, ri) => {
            const pair = sections[0].entries.slice(ri * 2, ri * 2 + 2)
            return (
              <div
                key={`web-${ri}`}
                className="section"
                style={{ height: '130vh' }}
              >
                <div
                  className="segment"
                  style={{ gridTemplateColumns: '0.5fr 0.5fr 0.5fr 0.5fr' }}
                >
                  {pair.map((entry, ei) => (
                    <Fragment key={ei}>
                      <div className="picture">
                        <img
                          className="influence-pic-img"
                          src={entry.img}
                          width={200}
                          height={200}
                          loading="lazy"
                          decoding="async"
                          alt=""
                        />
                      </div>
                      <div className="text">{entry.text}</div>
                    </Fragment>
                  ))}
                </div>
              </div>
            )
          }
        )}

        <div className="beforeSection">
          <div className="text">
            <h3>favorite people that work i find cool and shit</h3>
          </div>
        </div>

        {Array.from({ length: Math.ceil(sections[1].entries.length / 2) }).map(
          (_, ri) => {
            const pair = sections[1].entries.slice(ri * 2, ri * 2 + 2)
            return (
              <div
                key={`ppl-${ri}`}
                className="section"
                style={{ height: '130vh' }}
              >
                <div
                  className="segment"
                  style={{ gridTemplateColumns: '0.5fr 0.5fr 0.5fr 0.5fr' }}
                >
                  {pair.map((entry, ei) => (
                    <Fragment key={ei}>
                      <div className="picture">
                        <img
                          className="influence-pic-img"
                          src={entry.img}
                          width={200}
                          height={200}
                          loading="lazy"
                          decoding="async"
                          alt=""
                        />
                      </div>
                      <div className="text">{entry.text}</div>
                    </Fragment>
                  ))}
                </div>
              </div>
            )
          }
        )}
        </div>
      </div>
    </Popup>
  )
}
