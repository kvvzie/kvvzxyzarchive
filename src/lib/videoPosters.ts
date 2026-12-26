import type { PageVariant } from '../types/variant'
import homePoster from '../assets/images/video-posters/poster_home.webp'
import interestsPoster from '../assets/images/video-posters/poster_interests.webp'
import influencePoster from '../assets/images/video-posters/poster_influence.webp'
import defaultPoster from '../assets/images/video-posters/poster_default.webp'

export { homePoster, interestsPoster, influencePoster, defaultPoster }

export function getVideoPoster(variant: PageVariant): string {
  switch (variant) {
    case 'influence':
      return influencePoster
    case 'interests':
      return interestsPoster
    case 'home':
      return homePoster
    default:
      return defaultPoster
  }
}
