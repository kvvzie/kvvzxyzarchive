import type { PageVariant } from '../types/variant'

export function getPopupVariantClass(variant: PageVariant) {
  switch (variant) {
    case 'home':
      return 'home drain'
    case 'interests':
      return 'interests s2010'
    case 'influence':
      return 'influence'
    case 'pictures':
      return ''
    default:
      return ''
  }
}

export function getTaskbarVariantClass(variant: PageVariant) {
  switch (variant) {
    case 'home':
      return 'home drain'
    case 'interests':
      return 'interests s2010'
    case 'influence':
      return 'influence mlg'
    case 'pictures':
      return ''
    default:
      return ''
  }
}
