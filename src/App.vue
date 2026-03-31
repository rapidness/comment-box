<template>
  <div class="app">
    <div class="container">
      <h1 class="title">Vue3 + Element Plus 留言框组件</h1>
      <p class="subtitle">支持大数据量、虚拟滚动、分页加载、回复功能</p>

      <div class="demo-section">
        <el-card class="comment-card">
          <template #header>
            <div class="card-header">
              <span>留言板</span>
              <el-tag type="info">{{ formatNumber(totalComments) }} 条评论</el-tag>
            </div>
          </template>
          <CommentList ref="commentListRef" />
        </el-card>
      </div>

      <div class="features">
        <h2>功能特性</h2>
        <el-row :gutter="20">
          <el-col :span="8" v-for="feature in features" :key="feature.title">
            <el-card class="feature-card" shadow="hover">
              <el-icon class="feature-icon" :size="32">
                <component :is="feature.icon" />
              </el-icon>
              <h3>{{ feature.title }}</h3>
              <p>{{ feature.desc }}</p>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ChatLineRound,
  DataLine,
  Refresh,
  Pointer,
  Message,
  Delete
} from '@element-plus/icons-vue'
import CommentList from './components/CommentList.vue'

const commentListRef = ref<InstanceType<typeof CommentList>>()

// 总评论数
const totalComments = computed(() => {
  return commentListRef.value?.total || 0
})

// 格式化数字
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// 功能特性
const features = [
  {
    icon: 'ChatLineRound',
    title: '评论 & 回复',
    desc: '支持发表评论和回复他人评论，层级清晰'
  },
  {
    icon: 'DataLine',
    title: '大数据量支持',
    desc: '虚拟滚动 + 分页加载，轻松处理万级数据'
  },
  {
    icon: 'Refresh',
    title: '滚动加载',
    desc: '触底自动加载更多，流畅的用户体验'
  },
  {
    icon: 'Thumb',
    title: '点赞功能',
    desc: '支持点赞/取消点赞，实时更新点赞数'
  },
  {
    icon: 'Message',
    title: '表情支持',
    desc: '内置表情选择器，丰富评论内容'
  },
  {
    icon: 'Delete',
    title: '删除评论',
    desc: '支持删除自己的评论，操作便捷'
  }
]
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #f5f7fa;
  min-height: 100vh;
}

.app {
  padding: 40px 20px;
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

.title {
  text-align: center;
  font-size: 28px;
  color: #303133;
  margin-bottom: 8px;
}

.subtitle {
  text-align: center;
  color: #909399;
  margin-bottom: 32px;
}

.demo-section {
  margin-bottom: 40px;
}

.comment-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.features {
  margin-top: 40px;
}

.features h2 {
  text-align: center;
  margin-bottom: 24px;
  color: #303133;
}

.feature-card {
  text-align: center;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 12px;
}

.feature-icon {
  color: #409eff;
  margin-bottom: 12px;
}

.feature-card h3 {
  font-size: 16px;
  color: #303133;
  margin-bottom: 8px;
}

.feature-card p {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}
</style>
