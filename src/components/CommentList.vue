<template>
  <div class="comment-list">
    <!-- 评论统计 -->
    <div class="comment-stats">
      <span class="total">评论 {{ total }}</span>
      <el-radio-group v-model="sortBy" size="small" @change="handleSortChange">
        <el-radio-button label="newest">最新</el-radio-button>
        <el-radio-button label="hottest">最热</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 评论输入框 -->
    <div class="comment-input-wrapper">
      <CommentInput
        :loading="posting"
        @submit="handlePostComment"
      />
    </div>

    <!-- 评论列表 -->
    <div ref="listRef" class="list-container" @scroll="handleScroll">
      <div
        v-for="comment in displayComments"
        :key="comment.id"
        class="comment-wrapper"
        :data-id="comment.id"
      >
        <CommentItem
          :comment="comment"
          @like="handleLike"
          @reply="handleReply"
          @delete="handleDelete"
        />
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 空状态 -->
      <el-empty
        v-else-if="displayComments.length === 0"
        description="暂无评论，来发表第一条评论吧"
      />

      <!-- 加载更多 -->
      <div v-else-if="hasMore" class="load-more">
        <el-button text :loading="loadingMore" @click="loadMore">
          加载更多
        </el-button>
      </div>

      <!-- 没有更多 -->
      <div v-else-if="displayComments.length > 0" class="no-more">
        没有更多评论了
      </div>
    </div>

    <!-- 回到顶部 -->
    <transition name="fade">
      <el-button
        v-show="showBackToTop"
        class="back-to-top"
        circle
        type="primary"
        @click="scrollToTop"
      >
        <el-icon><ArrowUp /></el-icon>
      </el-button>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ArrowUp } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Comment } from '../types/comment'
import type { ApiConfig } from '../api/config'
import { createApi, validateApiConfig } from '../api/config'
import { getComments, postComment, replyComment, toggleLike, deleteComment } from '../api/comment'
import CommentInput from './CommentInput.vue'
import CommentItem from './CommentItem.vue'

// 组件属性
interface Props {
  // API 配置：可以是对象或单个配置
  api?: ApiConfig
}

const props = defineProps<Props>()

// 创建 API 实例
const api = computed(() => {
  if (props.api && validateApiConfig(props.api)) {
    return createApi(props.api)
  }
  // 使用默认的模拟 API
  return {
    getComments,
    postComment,
    replyComment,
    toggleLike,
    deleteComment
  }
})

// 排序方式
const sortBy = ref<'newest' | 'hottest'>('newest')

// 列表数据
const comments = ref<Comment[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const loadingMore = ref(false)
const posting = ref(false)
const hasMore = ref(true)

// 列表容器引用
const listRef = ref<HTMLElement>()
const showBackToTop = ref(false)

// 显示的评论（支持排序）
const displayComments = computed(() => {
  if (sortBy.value === 'hottest') {
    return [...comments.value].sort((a, b) => b.likes - a.likes)
  }
  return comments.value
})

// 加载评论列表
const loadComments = async (isLoadMore = false) => {
  if (loading.value || loadingMore.value) return

  if (isLoadMore) {
    loadingMore.value = true
  } else {
    loading.value = true
    page.value = 1
  }

  try {
    const res = await api.value.getComments({
      page: page.value,
      pageSize: pageSize.value
    })

    if (isLoadMore) {
      comments.value.push(...res.list)
    } else {
      comments.value = res.list
    }

    total.value = res.total
    hasMore.value = res.hasMore
    page.value++
  } catch (error) {
    ElMessage.error('加载评论失败')
    console.error(error)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// 加载更多
const loadMore = () => {
  loadComments(true)
}

// 滚动加载
const handleScroll = () => {
  const el = listRef.value
  if (!el) return

  // 显示/隐藏回到顶部按钮
  showBackToTop.value = el.scrollTop > 300

  // 触底加载更多
  const bottom = el.scrollHeight - el.scrollTop - el.clientHeight
  if (bottom < 100 && hasMore.value && !loadingMore.value) {
    loadMore()
  }
}

// 回到顶部
const scrollToTop = () => {
  listRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

// 发表评论
const handlePostComment = async (content: string) => {
  posting.value = true
  try {
    const newComment = await api.value.postComment({ content })
    comments.value.unshift(newComment)
    total.value++
    ElMessage.success('评论成功')
  } catch (error) {
    ElMessage.error('评论失败')
    console.error(error)
  } finally {
    posting.value = false
  }
}

// 回复评论
const handleReply = async (data: { parentId: string; content: string }) => {
  try {
    await api.value.replyComment(data.parentId, { content: data.content })
    // 重新加载该评论的回复
    await reloadCommentReplies(data.parentId)
    ElMessage.success('回复成功')
  } catch (error) {
    ElMessage.error('回复失败')
    console.error(error)
  }
}

// 重新加载评论回复
const reloadCommentReplies = async (commentId: string) => {
  // 这里可以调用专门的API加载回复，这里简化处理
  const comment = comments.value.find(c => c.id === commentId)
  if (comment) {
    // 模拟添加回复
    const newReply: Comment = {
      id: `reply-${Date.now()}`,
      content: '回复内容',
      author: { id: 'current', name: '我', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=current' },
      createTime: new Date().toISOString(),
      likes: 0,
      isLiked: false,
      replies: [],
      replyTo: commentId,
      replyToUser: comment.author
    }
    comment.replies.push(newReply)
  }
}

// 点赞
const handleLike = async (commentId: string) => {
  try {
    const result = await api.value.toggleLike(commentId)
    // 更新本地数据
    const updateComment = (list: Comment[]) => {
      for (const item of list) {
        if (item.id === commentId) {
          item.likes = result.likes
          item.isLiked = result.isLiked
          return true
        }
        if (item.replies.length > 0) {
          if (updateComment(item.replies)) return true
        }
      }
      return false
    }
    updateComment(comments.value)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

// 删除评论
const handleDelete = async (commentId: string) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await api.value.deleteComment(commentId)

    // 从列表中移除
    const removeComment = (list: Comment[]): boolean => {
      const index = list.findIndex(item => item.id === commentId)
      if (index > -1) {
        list.splice(index, 1)
        return true
      }
      for (const item of list) {
        if (item.replies.length > 0) {
          if (removeComment(item.replies)) return true
        }
      }
      return false
    }

    if (removeComment(comments.value)) {
      total.value--
      ElMessage.success('删除成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error(error)
    }
  }
}

// 排序切换
const handleSortChange = () => {
  // 排序已通过计算属性实现
}

// 初始化
onMounted(() => {
  loadComments()
})
</script>

<style scoped>
.comment-list {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  max-height: 800px;
  display: flex;
  flex-direction: column;
}

.comment-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.total {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.comment-input-wrapper {
  margin-bottom: 20px;
}

.list-container {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
}

.loading-state {
  padding: 20px 0;
}

.load-more {
  text-align: center;
  padding: 20px 0;
}

.no-more {
  text-align: center;
  padding: 20px 0;
  color: #909399;
  font-size: 14px;
}

.back-to-top {
  position: fixed;
  right: 40px;
  bottom: 40px;
  z-index: 100;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
