import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
// import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 独立构建模式（CDN 使用，包含所有依赖）
  if (mode === 'standalone') {
    return {
      plugins: [
        vue(),
      ],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/standalone.ts'),
          name: 'CommentBox',
          fileName: 'comment-box.standalone',
          formats: ['umd'],
        },
        rollupOptions: {
          // 不设置 external，将所有依赖打包进去
          output: {
            // 使用 IIFE 格式，直接执行
            format: 'umd',
            name: 'CommentBox',
            // 提取 CSS
            assetFileNames: (assetInfo) => {
              if (assetInfo.name === 'style.css') {
                return 'comment-box.standalone.css'
              }
              return assetInfo.name
            },
            // 替换版本号
            banner: '/*! CommentBox Standalone | MIT License */',
          },
        },
        // 压缩代码
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: false,
            drop_debugger: true,
          },
        },
        // 生成 sourcemap
        sourcemap: true,
        // 清空输出目录
        emptyOutDir: false,
        // 输出目录
        outDir: 'dist',
      },
      define: {
        '__VERSION__': JSON.stringify(process.env.npm_package_version || '0.1.0'),
        'process.env': JSON.stringify({}),
        'process.env.NODE_ENV': JSON.stringify('production'),
      },
    }
  }

  // 库构建模式（ESM/UMD，不包含依赖）
  if (mode === 'lib') {
    return {
      plugins: [
        vue(),
        dts({
          include: ['src/**/*'],
          exclude: ['src/**/*.spec.ts', 'src/**/*.test.ts'],
        }),
      ],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/index.ts'),
          name: 'VueCommentBox',
          fileName: 'vue-comment-box',
          formats: ['es', 'umd'],
        },
        rollupOptions: {
          // 外部依赖，不打包进库
          external: ['vue', 'element-plus', '@element-plus/icons-vue'],
          output: {
            // UMD 模式下提供全局变量
            globals: {
              vue: 'Vue',
              'element-plus': 'ElementPlus',
              '@element-plus/icons-vue': 'ElementPlusIconsVue',
            },
            // 使用命名导出
            exports: 'named',
            // 提取 CSS
            assetFileNames: (assetInfo) => {
              if (assetInfo.name === 'style.css') {
                return 'vue-comment-box.css'
              }
              return assetInfo.name
            },
          },
        },
        // 生成 sourcemap
        sourcemap: true,
        // 清空输出目录
        emptyOutDir: true,
      },
    }
  }

  // 默认开发/应用构建模式
  return {
    plugins: [
      vue(),
      // vueDevTools(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
  }
})
