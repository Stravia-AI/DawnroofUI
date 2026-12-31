export interface OAuthProviderItem {
  id: string
  label: string
  icon?: 'wechat' | 'qq' | 'alipay' | 'microsoft' | 'google' | 'github' | 'oidc' | 'custom'
  disabled?: boolean
  loading?: boolean
  hint?: string
}

export type AccountChoice = 'link' | 'create'

export type PermissionValue = 'inherit' | 'allow' | 'deny'
export interface PermissionGroup {
  id: string
  label: string
  items: readonly {
    id: string
    label: string
    description?: string
    inherited: 'allow' | 'deny'
    disabled?: boolean
  }[]
}
