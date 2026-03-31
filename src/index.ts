import type { App } from 'vue'
import type { GlobalConfig } from './global'

// 导入组件
import CommentList from './components/CommentList.vue'
import CommentItem from './components/CommentItem.vue'
import CommentInput from './components/CommentInput.vue'

// 导入配置
import { getGlobalConfig, setGlobalConfig } from './global'

// 导出类型
export type {
  User,
  Comment,
  CommentListResponse,
  PostCommentRequest,
  PaginationParams
} from './types/comment'

export type {
  ApiConfig,
  GetCommentsFn,
  PostCommentFn,
  ReplyCommentFn,
  ToggleLikeFn,
  DeleteCommentFn
} from './api/config'

export type { GlobalConfig } from './global'

// 导出组件
export { CommentList, CommentItem, CommentInput }

// 导出 API 类型和函数
export type {
  GetCommentsParams,
  PostCommentData,
  ReplyCommentData
} from './api/comment'

export {
  getComments,
  postComment,
  replyComment,
  toggleLike,
  deleteComment
} from './api/comment'

// 导出配置相关
export { getGlobalConfig, setGlobalConfig }

// 插件安装函数
export default {
  install(app: App, options?: GlobalConfig) {
    // 如果传入选项，合并到全局配置
    if (options) {
      setGlobalConfig(options)
    }

    // 注册组件
    app.component('CommentList', CommentList)
    app.component('CommentItem', CommentItem)
    app.component('CommentInput', CommentInput)
  }
}

// 为 UMD 构建暴露全局变量
if (typeof window !== 'undefined') {
  (window as any).VueCommentBox = {
    install: (app: App, options?: GlobalConfig) => {
      if (options) {
        setGlobalConfig(options)
      }
      app.component('CommentList', CommentList)
      app.component('CommentItem', CommentItem)
      app.component('CommentInput', CommentInput)
    },
    // 暴露配置方法
    getGlobalConfig,
    setGlobalConfig,
    // 暴露组件
    CommentList,
    CommentItem,
    CommentInput
  }
}
