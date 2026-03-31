import type { Comment, CommentListResponse, PostCommentRequest, PaginationParams } from '../types/comment'

// 导出类型供外部使用
export type GetCommentsParams = PaginationParams
export type PostCommentData = PostCommentRequest
export type ReplyCommentData = PostCommentRequest

/**
 * 模拟评论数据 API
 * 支持大数据量场景：虚拟滚动、分页加载
 */

// 模拟用户数据
const mockUsers = [
  { id: '1', name: '小明', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1' },
  { id: '2', name: '小红', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2' },
  { id: '3', name: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3' },
  { id: '4', name: '李四', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4' },
  { id: '5', name: '王五', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5' },
  { id: '6', name: '赵六', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=6' },
  { id: '7', name: '孙七', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=7' },
  { id: '8', name: '周八', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=8' },
]

// 评论内容模板
const commentTemplates = [
  '这个设计真的很棒！简洁又实用 👍',
  '感谢分享，学到了很多',
  '写得很好，期待更多内容',
  '这个组件可以复用吗？',
  '代码结构很清晰，学习了',
  '请问支持 TypeScript 吗？',
  '界面设计很美观，用户体验不错',
  '性能优化做得很好，大数据量也不卡顿',
  '虚拟滚动的实现思路很棒',
  'Element Plus 的组件用得恰到好处',
  '回复功能设计得很人性化',
  '可以添加删除评论的功能吗？',
  '点赞功能很流畅',
  '头像加载很快，CDN 选得不错',
  '整体风格很统一，赞！',
  '这个留言框组件我要收藏了',
  '代码注释很详细，易于理解',
  '响应式设计做得很好',
  '移动端适配也不错',
  '期待开源到 GitHub',
]

// 生成随机评论
function generateComment(id: number, isReply: boolean = false): Comment {
  const user = mockUsers[Math.floor(Math.random() * mockUsers.length)]
  const template = commentTemplates[Math.floor(Math.random() * commentTemplates.length)]
  const date = new Date()
  date.setMinutes(date.getMinutes() - Math.floor(Math.random() * 60 * 24 * 30))

  return {
    id: `comment-${id}`,
    content: template,
    author: user,
    createTime: date.toISOString(),
    likes: Math.floor(Math.random() * 100),
    isLiked: false,
    replies: [],
    ...(isReply && {
      replyTo: `comment-${Math.floor(Math.random() * id)}`,
      replyToUser: mockUsers[Math.floor(Math.random() * mockUsers.length)]
    })
  }
}

// 生成回复评论
function generateReplies(parentId: string, count: number): Comment[] {
  return Array.from({ length: count }, (_, i) => ({
    ...generateComment(parseInt(parentId.split('-')[1]) * 1000 + i, true),
    replyTo: parentId,
  }))
}

// 模拟大数据量存储
const mockComments: Comment[] = []
const TOTAL_COMMENTS = 10000 // 模拟1万条数据

// 初始化数据
function initMockData() {
  if (mockComments.length > 0) return

  for (let i = 0; i < TOTAL_COMMENTS; i++) {
    const comment = generateComment(i)
    // 随机添加回复（30%的概率有回复）
    if (Math.random() > 0.7) {
      const replyCount = Math.floor(Math.random() * 5) + 1
      comment.replies = generateReplies(comment.id, replyCount)
    }
    mockComments.push(comment)
  }
}

/**
 * 获取评论列表（支持分页）
 */
export async function getComments(params: PaginationParams): Promise<CommentListResponse> {
  initMockData()

  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 200))

  const { page, pageSize } = params
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const list = mockComments.slice(start, end)

  return {
    list,
    total: mockComments.length,
    hasMore: end < mockComments.length
  }
}

/**
 * 发表评论
 */
export async function postComment(data: PostCommentRequest): Promise<Comment> {
  await new Promise(resolve => setTimeout(resolve, 300))

  const newComment: Comment = {
    id: `comment-${Date.now()}`,
    content: data.content,
    author: mockUsers[0], // 当前用户
    createTime: new Date().toISOString(),
    likes: 0,
    isLiked: false,
    replies: [],
    ...(data.replyTo && { replyTo: data.replyTo }),
    ...(data.replyToUserId && { replyToUser: mockUsers.find(u => u.id === data.replyToUserId) })
  }

  // 添加到数据开头
  mockComments.unshift(newComment)

  return newComment
}

/**
 * 回复评论
 */
export async function replyComment(
  parentId: string,
  data: PostCommentRequest
): Promise<Comment> {
  await new Promise(resolve => setTimeout(resolve, 300))

  const parentComment = mockComments.find(c => c.id === parentId)
  if (!parentComment) {
    throw new Error('评论不存在')
  }

  const reply: Comment = {
    id: `reply-${Date.now()}`,
    content: data.content,
    author: mockUsers[0],
    createTime: new Date().toISOString(),
    likes: 0,
    isLiked: false,
    replies: [],
    replyTo: parentId,
    replyToUser: parentComment.author
  }

  parentComment.replies.push(reply)

  return reply
}

/**
 * 点赞/取消点赞
 */
export async function toggleLike(commentId: string): Promise<{ likes: number; isLiked: boolean }> {
  await new Promise(resolve => setTimeout(resolve, 100))

  const comment = mockComments.find(c => c.id === commentId)
  if (!comment) {
    // 在回复中查找
    for (const c of mockComments) {
      const reply = c.replies.find(r => r.id === commentId)
      if (reply) {
        reply.isLiked = !reply.isLiked
        reply.likes += reply.isLiked ? 1 : -1
        return { likes: reply.likes, isLiked: reply.isLiked }
      }
    }
    throw new Error('评论不存在')
  }

  comment.isLiked = !comment.isLiked
  comment.likes += comment.isLiked ? 1 : -1

  return { likes: comment.likes, isLiked: comment.isLiked }
}

/**
 * 删除评论
 */
export async function deleteComment(commentId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 200))

  const index = mockComments.findIndex(c => c.id === commentId)
  if (index > -1) {
    mockComments.splice(index, 1)
    return
  }

  // 在回复中查找并删除
  for (const c of mockComments) {
    const replyIndex = c.replies.findIndex(r => r.id === commentId)
    if (replyIndex > -1) {
      c.replies.splice(replyIndex, 1)
      return
    }
  }

  throw new Error('评论不存在')
}
