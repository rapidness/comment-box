<template>
  <div class="comment-item">
    <div class="comment-main">
      <el-avatar :size="40" :src="comment.author.avatar" />
      <div class="comment-content">
        <div class="comment-header">
          <span class="author-name">{{ comment.author.name }}</span>
          <span v-if="comment.replyToUser" class="reply-to">
            回复 <span class="reply-name">@{{ comment.replyToUser.name }}</span>
          </span>
          <el-tooltip :content="formatAbsoluteTime(comment.createTime)" placement="top">
            <span class="time">{{ formatRelativeTime(comment.createTime) }}</span>
          </el-tooltip>
        </div>
        <div class="comment-text">{{ comment.content }}</div>
        <div class="comment-actions">
          <el-button
            text
            size="small"
            :type="comment.isLiked ? 'primary' : 'default'"
            @click="handleLike"
          >
            <el-icon style="margin-right: 4px;"><Star /></el-icon>
            <span>{{ comment.likes || "点赞" }}</span>
          </el-button>
          <el-button text size="small" @click="handleReply">
            <el-icon style="margin-right: 4px;"><ChatDotRound /></el-icon>
            <span>回复</span>
          </el-button>
          <el-dropdown v-if="showDelete" @command="handleCommand">
            <el-button text size="small">
              <el-icon><More /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="delete" type="danger">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 回复输入框 -->
    <div v-if="showReplyInput" class="reply-input-wrapper">
      <CommentInput
        :reply-to-user="comment.author"
        submit-text="回复"
        show-cancel
        :loading="replyLoading"
        @submit="handleReplySubmit"
        @cancel="showReplyInput = false"
      />
    </div>

    <!-- 回复列表 -->
    <div v-if="comment.replies && comment.replies.length > 0" class="replies-list">
      <CommentItem
        v-for="reply in comment.replies"
        :key="reply.id"
        :comment="reply"
        is-reply
        @like="$emit('like', $event)"
        @reply="$emit('reply', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { More, Delete, Star, ChatDotRound } from "@element-plus/icons-vue";
import type { Comment, User } from "../types/comment";
import { formatRelativeTime, formatAbsoluteTime } from "../utils/time";
import CommentInput from "./CommentInput.vue";

interface Props {
  comment: Comment;
  isReply?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isReply: false,
});

const emit = defineEmits<{
  like: [commentId: string];
  reply: [data: { parentId: string; content: string }];
  delete: [commentId: string];
}>();

const showReplyInput = ref(false);
const replyLoading = ref(false);

// 当前用户ID（模拟）
const currentUserId = "current";

// 是否显示删除按钮
const showDelete = computed(() => {
  return props.comment.author.id === currentUserId;
});

// 点赞
const handleLike = () => {
  emit("like", props.comment.id);
};

// 点击回复
const handleReply = () => {
  showReplyInput.value = !showReplyInput.value;
};

// 提交回复
const handleReplySubmit = async (content: string) => {
  replyLoading.value = true;
  try {
    emit("reply", {
      parentId: props.comment.id,
      content,
    });
    showReplyInput.value = false;
  } finally {
    replyLoading.value = false;
  }
};

// 下拉菜单命令
const handleCommand = (command: string) => {
  if (command === "delete") {
    emit("delete", props.comment.id);
  }
};
</script>

<style scoped>
.comment-item {
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-main {
  display: flex;
  gap: 12px;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.author-name {
  font-weight: 500;
  color: #303133;
}

.reply-to {
  font-size: 13px;
  color: #606266;
}

.reply-name {
  color: #409eff;
}

.time {
  font-size: 12px;
  color: #909399;
}

.comment-text {
  color: #606266;
  line-height: 1.6;
  word-break: break-all;
  margin-bottom: 8px;
}

.comment-actions {
  display: flex;
  gap: 8px;
}

.comment-actions .el-button {
  padding: 4px 8px;
}

.reply-input-wrapper {
  margin-top: 12px;
  margin-left: 52px;
}

.replies-list {
  margin-top: 12px;
  margin-left: 52px;
  padding-left: 16px;
  border-left: 2px solid #e4e7ed;
}

.replies-list .comment-item {
  padding: 12px 0;
}
</style>
