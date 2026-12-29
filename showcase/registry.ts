export type Prop = [name: string, type: string, fallback: string, description: string]
export interface Entry {
  id: string
  name: string
  zh: string
  group: string
  description: string
  props: Prop[]
  keywords?: string
}

export const entries: Entry[] = []
