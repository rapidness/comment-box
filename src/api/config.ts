import type { Comment, CommentListResponse, PostCommentRequest, PaginationParams } from '../types/comment'

// API 函数类型定义
export type GetCommentsFn = (params: PaginationParams) => Promise<CommentListResponse>
export type PostCommentFn = (data: PostCommentRequest) => Promise<Comment>
export type ReplyCommentFn = (parentId: string, data: PostCommentRequest) => Promise<Comment>
export type ToggleLikeFn = (commentId: string) => Promise<{ likes: number; isLiked: boolean }>
export type DeleteCommentFn = (commentId: string) => Promise<void>

// API 配置对象
export interface ApiConfig {
  getComments?: GetCommentsFn | string
  postComment?: PostCommentFn | string
  replyComment?: ReplyCommentFn | string
  toggleLike?: ToggleLikeFn | string
  deleteComment?: DeleteCommentFn | string
}

// 默认的 fetch 包装函数
async function fetchGet(url: string, params: Record<string, any>): Promise<any> {
  const queryString = new URLSearchParams(params).toString()
  const fullUrl = queryString ? `${url}?${queryString}` : url
  const response = await fetch(fullUrl)
  if (!response.ok) throw new Error('Network error')
  return response.json()
}

async function fetchPost(url: string, data: any): Promise<any> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  if (!response.ok) throw new Error('Network error')
  return response.json()
}

async function fetchDelete(url: string): Promise<void> {
  const response = await fetch(url, { method: 'DELETE' })
  if (!response.ok) throw new Error('Network error')
}

// 将 URL 字符串转换为函数
function wrapGetComments(url: string): GetCommentsFn {
  return async (params) => fetchGet(url, params)
}

function wrapPostComment(url: string): PostCommentFn {
  return async (data) => fetchPost(url, data)
}

function wrapReplyComment(url: string): ReplyCommentFn {
  return async (parentId, data) => fetchPost(`${url}/${parentId}/reply`, data)
}

function wrapToggleLike(url: string): ToggleLikeFn {
  return async (commentId) => fetchPost(`${url}/${commentId}/like`, {})
}

function wrapDeleteComment(url: string): DeleteCommentFn {
  return async (commentId) => fetchDelete(`${url}/${commentId}`)
}

// 创建包装后的 API 对象
export function createApi(config: ApiConfig) {
  return {
    getComments: typeof config.getComments === 'string' 
      ? wrapGetComments(config.getComments) 
      : config.getComments!,
    postComment: typeof config.postComment === 'string' 
      ? wrapPostComment(config.postComment) 
      : config.postComment!,
    replyComment: typeof config.replyComment === 'string' 
      ? wrapReplyComment(config.replyComment) 
      : config.replyComment!,
    toggleLike: typeof config.toggleLike === 'string' 
      ? wrapToggleLike(config.toggleLike) 
      : config.toggleLike!,
    deleteComment: typeof config.deleteComment === 'string' 
      ? wrapDeleteComment(config.deleteComment) 
      : config.deleteComment!,
  }
}

// 检查配置是否完整
export function validateApiConfig(config: ApiConfig): boolean {
  return !!(config.getComments && config.postComment && config.replyComment && config.toggleLike && config.deleteComment)
}
