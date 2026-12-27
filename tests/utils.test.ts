import { expect, test } from 'bun:test'
import { cn, inputValue } from '../src/utils/utils.js'
import { buttonVariants } from '../src/ui/button/variants.js'

test('条件类与同组 Tailwind 冲突按最后一个值合并', () => {
  expect(cn('p-2 bg-card', false, ['p-4', { hidden: false }], 'bg-brand')).toBe('p-4 bg-brand')
})

test('主题阴影与标准阴影互相覆盖', () => {
  expect(cn('shadow-popover', 'shadow-none')).toBe('shadow-none')
  expect(cn('shadow-popover', 'shadow-lg')).toBe('shadow-lg')
  expect(cn('shadow-lg', 'shadow-card')).toBe('shadow-card')
})

test('按钮 CTA 和链接强调分开', () => {
  expect(buttonVariants()).toContain('bg-primary')
  expect(buttonVariants({ variant: 'link' })).toContain('text-brand')
})

test('表单值来自绑定控件', () => {
  expect(inputValue({ currentTarget: { value: '42' } } as unknown as Event)).toBe('42')
})
