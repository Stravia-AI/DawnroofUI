import type { HTMLTextareaAttributes } from 'svelte/elements'

import type { WithElementRef, WithoutChildren } from '../../utils/utils.js'

export type TextareaProps = WithoutChildren<WithElementRef<HTMLTextareaAttributes>>
