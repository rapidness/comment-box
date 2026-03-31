<template>
  <div class="comment-input">
    <div class="input-header">
      <el-avatar :size="40" :src="currentUser.avatar" />
      <div class="user-info">
        <span class="username">{{ currentUser.name }}</span>
        <span v-if="replyToUser" class="reply-info">
          回复 <span class="reply-name">@{{ replyToUser.name }}</span>
        </span>
      </div>
    </div>
    <div class="input-body">
      <el-input
        v-model="content"
        type="textarea"
        :rows="3"
        :placeholder="placeholder"
        :maxlength="500"
        show-word-limit
        resize="none"
        @keydown.enter.prevent="handleEnter"
      />
    </div>
    <div class="input-footer">
      <div class="actions">
        <el-tooltip content="表情" placement="top">
          <el-button text @click="showEmoji = !showEmoji">
            <el-icon><span style="font-size: 18px; font-style: normal">😀</span></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="图片" placement="top">
          <el-button text>
            <el-icon><Picture /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
      <div class="submit-area">
        <span class="tip">Ctrl + Enter 快速发送</span>
        <el-button
          type="primary"
          :disabled="!content.trim() || loading"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ submitText }}
        </el-button>
        <el-button v-if="showCancel" @click="handleCancel">取消</el-button>
      </div>
    </div>
    <!-- 表情选择器 -->
    <div v-if="showEmoji" class="emoji-picker">
      <div class="emoji-list">
        <span v-for="emoji in emojis" :key="emoji" class="emoji-item" @click="insertEmoji(emoji)">
          {{ emoji }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { Picture } from "@element-plus/icons-vue";
import type { User } from "../types/comment";

interface Props {
  placeholder?: string;
  submitText?: string;
  showCancel?: boolean;
  replyToUser?: User | null;
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: "写下你的评论...",
  submitText: "发表评论",
  showCancel: false,
  replyToUser: null,
  loading: false,
});

const emit = defineEmits<{
  submit: [content: string];
  cancel: [];
}>();

const content = ref("");
const showEmoji = ref(false);

// 当前用户
const currentUser: User = {
  id: "current",
  name: "我",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=current",
};

// 常用表情
const emojis = [
  "😀",
  "😃",
  "😄",
  "😁",
  "😅",
  "😂",
  "🤣",
  "😊",
  "😇",
  "🙂",
  "🙃",
  "😉",
  "😌",
  "😍",
  "🥰",
  "😘",
  "😗",
  "😙",
  "😚",
  "😋",
  "😛",
  "😝",
  "😜",
  "🤪",
  "🤨",
  "🧐",
  "🤓",
  "😎",
  "🥸",
  "🤩",
  "🥳",
  "😏",
  "😒",
  "😞",
  "😔",
  "😟",
  "😕",
  "🙁",
  "☹️",
  "😣",
  "😖",
  "😫",
  "😩",
  "🥺",
  "😢",
  "😭",
  "😤",
  "😠",
  "😡",
  "🤬",
  "🤯",
  "😳",
  "🥵",
  "🥶",
  "😱",
  "😨",
  "😰",
  "😥",
  "😓",
  "🤗",
  "🤔",
  "🤭",
  "🤫",
  "🤥",
  "😶",
  "😐",
  "😑",
  "😬",
  "🙄",
  "😯",
  "😦",
  "😧",
  "😮",
  "😲",
  "🥱",
  "😴",
  "🤤",
  "😪",
  "😵",
  "🤐",
  "🥴",
  "🤢",
  "🤮",
  "🤧",
  "😷",
  "🤒",
  "🤕",
  "🤑",
  "🤠",
  "😈",
  "👿",
  "👹",
  "👺",
  "🤡",
  "💩",
  "👻",
  "💀",
  "☠️",
  "👽",
  "👾",
  "🤖",
  "🎃",
  "😺",
  "😸",
  "😹",
  "😻",
  "😼",
  "😽",
  "🙀",
  "😿",
  "😾",
  "👍",
  "👎",
  "👏",
  "🙌",
  "👐",
  "🤲",
  "🤝",
  "🤜",
  "🤛",
  "✊",
  "👊",
  "🤞",
  "✌️",
  "🤟",
  "🤘",
  "👌",
  "🤏",
  "👈",
  "👉",
  "👆",
  "👇",
  "☝️",
  "✋",
  "🤚",
  "🖐️",
  "🖖",
  "👋",
  "🤙",
  "💪",
  "🦾",
  "🖕",
  "✍️",
  "🙏",
  "💋",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "🖤",
  "🤍",
  "🤎",
  "💔",
  "❣️",
  "💕",
  "💞",
  "💓",
  "💗",
  "💖",
  "💘",
  "💝",
];

// 插入表情
const insertEmoji = (emoji: string) => {
  content.value += emoji;
  showEmoji.value = false;
};

// 处理回车键
const handleEnter = (e: KeyboardEvent) => {
  if (e.ctrlKey) {
    handleSubmit();
  }
};

// 提交
const handleSubmit = () => {
  const trimmed = content.value.trim();
  if (!trimmed || props.loading) return;
  emit("submit", trimmed);
  content.value = "";
  showEmoji.value = false;
};

// 取消
const handleCancel = () => {
  content.value = "";
  showEmoji.value = false;
  emit("cancel");
};

// 暴露方法
defineExpose({
  focus: () => {
    // 可以在这里添加聚焦逻辑
  },
  clear: () => {
    content.value = "";
  },
});
</script>

<style scoped>
.comment-input {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #e4e7ed;
}

.input-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.username {
  font-weight: 500;
  color: #303133;
}

.reply-info {
  font-size: 12px;
  color: #909399;
}

.reply-name {
  color: #409eff;
}

.input-body {
  margin-bottom: 12px;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.actions {
  display: flex;
  gap: 8px;
}

.submit-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tip {
  font-size: 12px;
  color: #909399;
}

.emoji-picker {
  margin-top: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.emoji-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-height: 150px;
  overflow-y: auto;
}

.emoji-item {
  cursor: pointer;
  font-size: 20px;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}

.emoji-item:hover {
  background: #e4e7ed;
}
</style>
