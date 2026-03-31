# Vue Comment Box

一个基于 Vue 3 + Element Plus 的评论组件库。

## 安装

```bash
npm install vue-comment-box
# 或
yarn add vue-comment-box
```

## 依赖

确保你的项目已安装以下依赖：

```bash
npm install vue element-plus @element-plus/icons-vue
```

## 使用方式

### 1. 全局注册（推荐）

```ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import VueCommentBox from 'vue-comment-box'
import 'vue-comment-box/dist/vue-comment-box.css'

const app = createApp(App)
app.use(ElementPlus)

// 方式一：使用默认配置（内置模拟 API）
app.use(VueCommentBox)

// 方式二：传入自定义 API 配置
app.use(VueCommentBox, {
  api: {
    // 传入 API 函数
    getComments: async (params) => {
      const res = await fetch(`/api/comments?page=${params.page}&pageSize=${params.pageSize}`)
      return res.json()
    },
    postComment: async (data) => {
      const res = await fetch('/api/comments', {
        method: 'POST',
        body: JSON.stringify(data)
      })
      return res.json()
    },
    replyComment: async (parentId, data) => {
      const res = await fetch(`/api/comments/${parentId}/reply`, {
        method: 'POST',
        body: JSON.stringify(data)
      })
      return res.json()
    },
    toggleLike: async (commentId) => {
      const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' })
      return res.json()
    },
    deleteComment: async (commentId) => {
      await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
    }
  }
})
```

### 2. 局部导入

```vue
<template>
  <!-- 使用默认 API（模拟数据） -->
  <CommentList />
  
  <!-- 传入自定义 API 配置 -->
  <CommentList :api="apiConfig" />
</template>

<script setup>
import { CommentList } from 'vue-comment-box'
import 'vue-comment-box/dist/vue-comment-box.css'

// API 配置（函数方式）
const apiConfig = {
  getComments: async (params) => {
    const res = await fetch(`/api/comments?page=${params.page}&pageSize=${params.pageSize}`)
    return res.json()
  },
  postComment: async (data) => {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return res.json()
  },
  replyComment: async (parentId, data) => {
    const res = await fetch(`/api/comments/${parentId}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return res.json()
  },
  toggleLike: async (commentId) => {
    const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' })
    return res.json()
  },
  deleteComment: async (commentId) => {
    await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
  }
}
</script>
```

### 3. 传入 API 地址（URL 方式）

```vue
<template>
  <CommentList :api="apiUrls" />
</template>

<script setup>
import { CommentList } from 'vue-comment-box'

// API 配置（URL 方式）- 组件会自动处理 fetch
const apiUrls = {
  getComments: '/api/comments',           // GET 请求
  postComment: '/api/comments',           // POST 请求
  replyComment: '/api/comments',          // POST /{parentId}/reply
  toggleLike: '/api/comments',            // POST /{commentId}/like
  deleteComment: '/api/comments'          // DELETE /{commentId}
}
</script>
```

### 4. 通过 CDN 引入（Standalone 独立版 - 推荐）

最简单的方式，只需引入 **一个 JS 文件**，CSS 会自动加载：

```html
<!DOCTYPE html>
<html>
<body>
  <!-- 评论组件挂载点 -->
  <div id="comment-box"></div>
  
  <!-- 只需引入这一个 JS 文件，CSS 会自动加载 -->
  <script src="https://unpkg.com/vue-comment-box/dist/comment-box.standalone.umd.cjs"></script>
  
  <script>
    // 方式一：简单初始化（使用默认模拟数据）
    CommentBox.init()
    // 或指定挂载点
    CommentBox.init({ el: '#comment-box' })
    
    // 方式二：传入 API URL（推荐）
    CommentBox.init({
      el: '#comment-box',
      api: {
        getComments: '/api/comments',
        postComment: '/api/comments',
        replyComment: '/api/comments',
        toggleLike: '/api/comments',
        deleteComment: '/api/comments'
      }
    })
    
    // 方式三：传入自定义函数
    CommentBox.init({
      el: '#comment-box',
      api: {
        getComments: async (params) => {
          const res = await fetch(`/api/comments?page=${params.page}&pageSize=${params.pageSize}`)
          return res.json()
        },
        postComment: async (data) => {
          const res = await fetch('/api/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          })
          return res.json()
        },
        replyComment: async (parentId, data) => {
          const res = await fetch(`/api/comments/${parentId}/reply`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          })
          return res.json()
        },
        toggleLike: async (commentId) => {
          const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' })
          return res.json()
        },
        deleteComment: async (commentId) => {
          await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
        }
      }
    })
  </script>
</body>
</html>
```

**配置说明**：

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `el` | string | `#app` | 挂载元素选择器 |
| `api` | object | `{}` | API 配置（函数或 URL） |
| `autoLoadCss` | boolean | `true` | 是否自动加载 CSS |
| `cssUrl` | string | 自动计算 | 自定义 CSS 文件路径 |

**自动初始化**：也可以通过配置对象自动初始化，无需调用 `init`：

```html
<script>
  // DOM 加载完成后自动初始化
  window.commentBoxConfig = {
    el: '#comment-box',
    api: {
      getComments: '/api/comments',
      postComment: '/api/comments',
      replyComment: '/api/comments',
      toggleLike: '/api/comments',
      deleteComment: '/api/comments'
    }
  }
</script>
<script src="https://unpkg.com/vue-comment-box/dist/comment-box.standalone.umd.cjs"></script>
```

**手动引入 CSS（如需禁用自动加载）**：

```html
<head>
  <link rel="stylesheet" href="https://unpkg.com/vue-comment-box/dist/comment-box.standalone.css" />
</head>
<body>
  <div id="comment-box"></div>
  <script src="https://unpkg.com/vue-comment-box/dist/comment-box.standalone.umd.cjs"></script>
  <script>
    CommentBox.init({
      el: '#comment-box',
      autoLoadCss: false,  // 禁用自动加载 CSS
      api: { /* ... */ }
    })
  </script>
</body>
```

### 5. 通过 CDN 引入（UMD 模块方式）

如果需要与其他 Vue 组件一起使用，可以用模块方式：

```html
<!DOCTYPE html>
<html>
<head>
  <!-- 引入 Vue 3 -->
  <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
  <!-- 引入 Element Plus -->
  <link rel="stylesheet" href="https://unpkg.com/element-plus/dist/index.css" />
  <script src="https://unpkg.com/element-plus"></script>
  <script src="https://unpkg.com/@element-plus/icons-vue"></script>
  <!-- 引入组件库 -->
  <link rel="stylesheet" href="https://unpkg.com/vue-comment-box/dist/vue-comment-box.css" />
  <script src="https://unpkg.com/vue-comment-box/dist/vue-comment-box.umd.cjs"></script>
</head>
<body>
  <div id="app">
    <comment-list></comment-list>
  </div>
  
  <script>
    const { createApp } = Vue
    
    // 全局配置 API（可选）
    window.commentBox = {
      api: {
        // 方式一：传入 URL 字符串
        getComments: '/api/comments',
        postComment: '/api/comments',
        replyComment: '/api/comments',
        toggleLike: '/api/comments',
        deleteComment: '/api/comments'
        
        // 方式二：传入自定义函数
        // getComments: async function(params) {
        //   const res = await fetch(`/api/comments?page=${params.page}`)
        //   return res.json()
        // },
        // ...
      }
    }
    
    const app = createApp({})
    
    // 注册 Element Plus
    app.use(ElementPlus)
    
    // 注册组件库（会自动读取 window.commentBox 配置）
    app.use(VueCommentBox)
    
    app.mount('#app')
  </script>
</body>
</html>
```

### 6. 混合使用方式

```vue
<template>
  <!-- 大部分使用默认 API，某个组件使用特殊配置 -->
  <CommentList />
  <CommentList :api="specialApiConfig" />
</template>

<script setup>
import { CommentList, setGlobalConfig } from 'vue-comment-box'

// 设置全局 API 配置
setGlobalConfig({
  api: {
    getComments: '/api/comments',
    postComment: '/api/comments',
    replyComment: '/api/comments',
    toggleLike: '/api/comments',
    deleteComment: '/api/comments'
  }
})

// 特殊配置覆盖全局配置
const specialApiConfig = {
  getComments: '/api/special-comments',
  postComment: '/api/special-comments',
  replyComment: '/api/special-comments',
  toggleLike: '/api/special-comments',
  deleteComment: '/api/special-comments'
}
</script>
```

## 组件 API

### CommentList 组件

评论列表组件，包含完整的评论功能。

```vue
<CommentList :api="apiConfig" />
```

| 属性 | 类型 | 说明 |
|------|------|------|
| api | ApiConfig | API 配置（可选，不传使用默认模拟数据） |

### CommentItem 组件

单条评论组件。

| 属性 | 类型 | 说明 |
|------|------|------|
| comment | Comment | 评论数据对象 |

| 事件 | 参数 | 说明 |
|------|------|------|
| like | commentId: string | 点赞/取消点赞 |
| reply | { parentId: string, content: string } | 回复评论 |
| delete | commentId: string | 删除评论 |

### CommentInput 组件

评论输入组件。

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| placeholder | string | '写下你的评论...' | 输入框占位符 |
| submitText | string | '发表评论' | 提交按钮文字 |
| showCancel | boolean | false | 是否显示取消按钮 |
| replyToUser | User \| null | null | 回复目标用户 |
| loading | boolean | false | 加载状态 |

| 事件 | 参数 | 说明 |
|------|------|------|
| submit | content: string | 提交评论 |
| cancel | - | 取消 |

## 类型定义

```ts
import type { 
  User, 
  Comment, 
  CommentListResponse,
  ApiConfig,
  GlobalConfig
} from 'vue-comment-box'
```

### User

```ts
interface User {
  id: string
  name: string
  avatar: string
}
```

### Comment

```ts
interface Comment {
  id: string
  content: string
  author: User
  createTime: string
  likes: number
  isLiked: boolean
  replies: Comment[]
  replyTo?: string
  replyToUser?: User
}
```

### ApiConfig

```ts
interface ApiConfig {
  // 可以是函数或 URL 字符串
  getComments?: ((params: PaginationParams) => Promise<CommentListResponse>) | string
  postComment?: ((data: PostCommentRequest) => Promise<Comment>) | string
  replyComment?: ((parentId: string, data: PostCommentRequest) => Promise<Comment>) | string
  toggleLike?: ((commentId: string) => Promise<{ likes: number; isLiked: boolean }>) | string
  deleteComment?: ((commentId: string) => Promise<void>) | string
}
```

### StandaloneConfig（独立版配置）

```ts
interface StandaloneConfig {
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
```

## API 接口约定

当使用 URL 字符串方式时，组件会按以下约定发送请求：

| 操作 | 方法 | URL 格式 | 请求体 | 响应 |
|------|------|----------|--------|------|
| 获取评论列表 | GET | `/api/comments?page=1&pageSize=20` | - | `{ list: Comment[], total: number, hasMore: boolean }` |
| 发表评论 | POST | `/api/comments` | `{ content: string, replyTo?: string }` | `Comment` |
| 回复评论 | POST | `/api/comments/{parentId}/reply` | `{ content: string }` | `Comment` |
| 点赞 | POST | `/api/comments/{commentId}/like` | - | `{ likes: number, isLiked: boolean }` |
| 删除评论 | DELETE | `/api/comments/{commentId}` | - | - |

## 开发

```bash
# 安装依赖
yarn install

# 启动开发服务器
yarn dev

# 构建库
yarn build:lib
```

## 发布到 NPM

```bash
# 1. 登录 npm
npm login

# 2. 构建
yarn build:lib

# 3. 发布
npm publish
```

## License

MIT
