/**
 * 评论/留言类型定义
 */

// 用户信息
export interface User {
  id: string
  name: string
  avatar: string
}

// 评论数据
export interface Comment {
  id: string
  content: string
  author: User
  createTime: string
  likes: number
  isLiked: boolean
  replies: Comment[]
  replyTo?: string // 回复给某条评论的ID
  replyToUser?: User // 回复给某个用户
}

// 评论列表响应
export interface CommentListResponse {
  list: Comment[]
  total: number
  hasMore: boolean
}

// 发表评论请求
export interface PostCommentRequest {
  content: string
  replyTo?: string
  replyToUserId?: string
}

// 分页参数
export interface PaginationParams {
  page: number
  pageSize: number
}
