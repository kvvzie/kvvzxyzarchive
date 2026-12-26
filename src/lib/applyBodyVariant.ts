import type { PageVariant } from '../types/variant'

export function applyBodyVariant(variant: PageVariant) {
  document.body.classList.remove(
    'page-default',
    'page-home',
    'page-interests',
    'page-influence',
    'page-pictures',
    'page-donations',
    'page-cds',
    'theme-red',
    'theme-pink',
    'theme-green'
  )

  document.body.classList.add(`page-${variant}`)
  if (variant === 'interests') {
    document.body.classList.add('theme-red')
  }
}
