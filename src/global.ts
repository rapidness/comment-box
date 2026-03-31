import type { ApiConfig } from './api/config'

// 全局配置类型
export interface GlobalConfig {
  // API 配置
  api?: ApiConfig
  // 其他全局配置
  locale?: 'zh-CN' | 'en'
  // 主题配置
  theme?: {
    primaryColor?: string
  }
}

// 默认配置
const defaultConfig: GlobalConfig = {
  locale: 'zh-CN'
}

// 获取全局配置（支持 UMD 方式）
export function getGlobalConfig(): GlobalConfig {
  // 浏览器环境下读取 window.commentBox 配置
  if (typeof window !== 'undefined' && (window as any).commentBox) {
    return {
      ...defaultConfig,
      ...(window as any).commentBox
    }
  }
  return defaultConfig
}

// 设置全局配置
export function setGlobalConfig(config: GlobalConfig) {
  if (typeof window !== 'undefined') {
    (window as any).commentBox = {
      ...(window as any).commentBox,
      ...config
    }
  }
}
