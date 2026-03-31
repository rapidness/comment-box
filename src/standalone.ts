import { createApp, h } from 'vue'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import CommentList from './components/CommentList.vue'
import type { ApiConfig } from './api/config'
import 'element-plus/dist/index.css'

// 独立版本配置接口
export interface StandaloneConfig {
  // 挂载元素选择器，默认 '#app'
  el?: string
  // API 配置（支持函数或 URL 字符串）
  api?: ApiConfig
  // 评论列表标题
  title?: string
  // 主题配置
  theme?: {
    primaryColor?: string
  }
  // 是否自动加载 CSS，默认 true
  autoLoadCss?: boolean
  // CSS 文件路径（如果不指定则自动计算）
  cssUrl?: string
  // 其他选项
  options?: {
    // 每页显示数量
    pageSize?: number
    // 是否显示排序
    showSort?: boolean
    // 占位符文字
    placeholder?: string
  }
}

// 默认配置
const defaultConfig: Required<StandaloneConfig> = {
  el: '#app',
  api: {},
  title: '评论',
  theme: {
    primaryColor: '#409eff'
  },
  autoLoadCss: true,
  cssUrl: '',
  options: {
    pageSize: 20,
    showSort: true,
    placeholder: '写下你的评论...'
  }
}

// 自动加载 CSS
function loadCss(cssUrl?: string) {
  // 如果已存在则不再加载
  if (document.querySelector('link[data-comment-box-css]')) {
    console.log('[CommentBox] CSS 已存在，跳过加载')
    return
  }

  let url = cssUrl

  // 如果没有指定 URL，自动计算
  if (!url) {
    // 获取当前脚本的路径
    const currentScript = document.currentScript as HTMLScriptElement
    // 兼容方式：通过查询所有 script 标签找到当前执行的脚本
    const scripts = document.querySelectorAll('script[src*="comment-box"]')
    const scriptSrc = currentScript?.src || (scripts.length > 0 ? scripts[scripts.length - 1].getAttribute('src') : null)
    
    if (scriptSrc) {
      // 将 .umd.cjs 替换为 .css
      url = scriptSrc.replace(/\.umd\.cjs$/, '.css').replace(/\.js$/, '.css')
    }
  }

  if (!url) {
    console.warn('[CommentBox] 无法自动计算 CSS 路径，请手动引入 CSS')
    return
  }

  // 确保有 head
  if (!document.head) {
    console.warn('[CommentBox] document.head 不存在，延迟加载 CSS')
    // 延迟到 DOM 加载完成
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => loadCss(cssUrl))
    } else {
      setTimeout(() => loadCss(cssUrl), 0)
    }
    return
  }

  // 创建 link 标签
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = url
  link.setAttribute('data-comment-box-css', 'true')
  
  // 插入到 head
  document.head.appendChild(link)
  console.log('[CommentBox] 已自动加载 CSS:', url)
}

// 初始化函数
export function init(config: StandaloneConfig = {}) {
  // 合并配置
  const mergedConfig = {
    ...defaultConfig,
    ...config,
    theme: { ...defaultConfig.theme, ...config.theme },
    options: { ...defaultConfig.options, ...config.options }
  }

  // 自动加载 CSS
  if (mergedConfig.autoLoadCss) {
    loadCss(mergedConfig.cssUrl)
  }

  // 获取挂载元素
  const container = document.querySelector(mergedConfig.el)
  if (!container) {
    console.error(`[CommentBox] 找不到元素: ${mergedConfig.el}`)
    return null
  }

  // 创建 Vue 应用
  const app = createApp({
    setup() {
      return () => h(CommentList, {
        api: mergedConfig.api
      })
    }
  })

  // 注册 Element Plus
  app.use(ElementPlus)

  // 注册所有图标
  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }

  // 挂载
  app.mount(container)

  console.log('[CommentBox] 已初始化到:', mergedConfig.el)
  return app
}

// 自动初始化（如果配置了 window.commentBoxConfig）
if (typeof window !== 'undefined') {
  const win = window as any
  
  // 暴露全局初始化函数
  win.CommentBox = {
    init,
    version: '__VERSION__'
  }

  // 如果存在 window.commentBoxConfig，DOM 加载完成后自动初始化
  if (win.commentBoxConfig) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => init(win.commentBoxConfig))
    } else {
      init(win.commentBoxConfig)
    }
  }
}

export default { init }
