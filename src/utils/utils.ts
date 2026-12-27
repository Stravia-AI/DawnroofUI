import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ['card', 'popover'] } },
})

export type WithElementRef<T, E extends HTMLElement = HTMLElement> = T & { ref?: E | null }
export type WithoutChild<T> = Omit<T, 'child'>
export type WithoutChildren<T> = Omit<T, 'children'>
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Reads `.value` off an input/textarea/select `oninput` or `onchange` event. */
export function inputValue(event: Event): string {
  return (event.currentTarget as HTMLInputElement).value
}
