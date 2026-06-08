<template>
  <Login v-if="!isLoggedIn" @login-success="handleLoginSuccess" />
  
  <div v-else class="min-h-screen flex bg-gray-50">
    <aside class="w-64 bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0 z-40">
      <div class="p-4 border-b border-gray-200">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </div>
          <div>
            <h1 class="font-bold text-gray-800">健康AI助手</h1>
            <p class="text-xs text-gray-500">专业健康咨询</p>
          </div>
        </div>
      </div>

      <div class="p-3 space-y-2">
        <button 
          @click="newChat"
          class="w-full flex items-center gap-3 px-4 py-3 bg-primary text-white rounded-xl font-medium hover:opacity-90 transition-all"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>新对话</span>
        </button>
      </div>

      <div class="px-3 py-2">
        <button 
          @click="currentView = 'health-record'"
          class="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          :class="{ 'bg-primary/10 text-primary': currentView === 'health-record' }"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
          <span>个人健康记录</span>
        </button>
        <button class="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          <span>云盘</span>
        </button>
        <button class="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-all justify-between">
          <div class="flex items-center gap-3">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
            </svg>
            <span>更多</span>
          </div>
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-3">
        <div class="text-xs text-gray-400 px-2 mb-2">历史对话</div>
        <div class="space-y-1">
          <div 
            v-for="chat in chatHistory" 
            :key="chat.id"
            @click="selectChat(chat)"
            class="flex items-start gap-3 px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-100 transition-all"
            :class="{ 'bg-gray-100': selectedChatId === chat.id }"
          >
            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
              <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-800 truncate">{{ chat.chat_title || chat.title }}</p>
              <p class="text-xs text-gray-400 truncate">{{ chat.last_message || chat.lastMessage }}</p>
            </div>
            <span class="text-xs text-gray-400 flex-shrink-0">{{ chat.updated_at ? formatChatTime(chat.updated_at) : chat.time }}</span>
          </div>
        </div>
      </div>

      <div class="p-3 border-t border-gray-200">
        <div class="flex items-center gap-3">
          <div 
            class="w-9 h-9 rounded-xl border-2 border-primary/30 flex items-center justify-center cursor-pointer hover:border-primary hover:shadow-md transition-all"
            @click="toggleUserPanel"
          >
            <div class="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span class="text-white text-xs font-medium">{{ currentUser?.nickname?.charAt(0) || currentUser?.username?.charAt(0) || '?' }}</span>
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-800 truncate">{{ currentUser?.nickname || currentUser?.username }}</p>
            <p class="text-xs text-gray-400">{{ currentUser?.email }}</p>
          </div>
          <button @click="handleLogout" class="p-2 text-gray-400 hover:text-red-500 transition-all" title="退出登录">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <div v-if="showUserPanel" class="fixed top-20 left-72 bg-white rounded-xl shadow-lg border border-gray-100 p-4 w-64 z-50">
      <div>
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <span class="text-white text-sm font-medium">{{ currentUser?.nickname?.charAt(0) || currentUser?.username?.charAt(0) || '?' }}</span>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-700">{{ currentUser?.nickname || currentUser?.username }}</p>
            <p class="text-xs text-gray-400">{{ currentUser?.email }}</p>
          </div>
        </div>
        <div class="border-t pt-3 space-y-2">
          <p class="text-xs text-gray-500">用户ID: {{ currentUser?.id }}</p>
          <p class="text-xs text-gray-500">注册时间: {{ formatDate(currentUser?.created_at) }}</p>
          <button 
            @click="handleLogout"
            class="w-full py-2 text-sm text-red-500 hover:text-red-600 transition-colors"
          >
            退出登录
          </button>
        </div>
      </div>
    </div>

    <main class="flex-1 ml-64 min-h-screen">
      <HealthRecord 
        v-if="currentView === 'health-record'" 
        @diagnose="handleHealthDiagnose"
      />
      
      <div v-else class="w-full h-screen flex flex-col">
        <div v-if="!selectedChatId" class="flex-1 flex flex-col items-center justify-center text-center px-6">
          <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-6">
            <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </div>
          <h2 class="text-xl font-bold text-gray-800 mb-2">健康AI助手</h2>
          <p class="text-gray-500 mb-8">您的专业健康咨询伙伴，随时为您解答健康疑问</p>
          <div class="grid grid-cols-2 gap-3 w-full max-w-md">
            <button @click="startQuickChat('感冒怎么办')" class="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-primary hover:text-primary transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"/>
              </svg>
              <span class="text-sm">感冒怎么办</span>
            </button>
            <button @click="startQuickChat('饮食建议')" class="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-primary hover:text-primary transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              <span class="text-sm">饮食建议</span>
            </button>
            <button @click="startQuickChat('运动指导')" class="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-primary hover:text-primary transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
              <span class="text-sm">运动指导</span>
            </button>
            <button @click="startQuickChat('睡眠问题')" class="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-primary hover:text-primary transition-all">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
              </svg>
              <span class="text-sm">睡眠问题</span>
            </button>
          </div>
        </div>

        <div v-else class="flex-1 flex flex-col bg-white border-l border-gray-200">
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <svg class="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
              </div>
              <div>
                <h3 class="font-medium text-gray-800">{{ currentChatTitle }}</h3>
                <p class="text-xs text-gray-400">健康咨询中</p>
              </div>
            </div>
            <button @click="deleteChat" class="text-gray-400 hover:text-red-500 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>

          <div 
            ref="messagesContainer"
            class="flex-1 overflow-y-auto p-4 space-y-4"
          >
            <div 
              v-for="(msg, index) in messages" 
              :key="msg.id"
              class="message"
              :class="[
                msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'
              ]"
            >
              <div 
                class="max-w-[75%] px-4 py-3 rounded-2xl"
                :class="[
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-br-md' 
                    : 'bg-gray-50 text-gray-800 rounded-bl-md'
                ]"
              >
                <div class="flex items-center gap-2 mb-1">
                  <div 
                    class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium"
                    :class="[
                      msg.role === 'user' ? 'bg-white/30 text-white' : 'bg-primary/10 text-primary'
                    ]"
                  >
                    {{ msg.role === 'user' ? '您' : 'AI' }}
                  </div>
                  <span class="text-xs opacity-60">{{ formatTime(msg.timestamp) }}</span>
                </div>
                <div 
                  class="text-sm leading-relaxed"
                  v-html="msg.role === 'assistant' ? parseMarkdown(msg.content) : msg.content"
                ></div>
              </div>
            </div>

            <div v-if="isTyping" class="flex justify-start">
              <div class="bg-gray-50 px-4 py-3 rounded-2xl rounded-bl-md max-w-[75%]">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-medium">AI</div>
                  <div class="flex gap-1">
                    <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
                    <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
                    <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t border-gray-100 p-4">
            <div class="flex items-center gap-3 mb-3">
              <button class="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all" title="快速提问">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </button>
              <label class="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all cursor-pointer" title="文件上传">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                </svg>
                <input 
                  type="file" 
                  class="hidden" 
                  @change="handleFileUpload" 
                  accept=".txt,.pdf,.doc,.docx,.json,.csv,.xlsx,.xls,.jpg,.jpeg,.png,.gif"
                  multiple
                />
              </label>
              <button class="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all" title="语音输入">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </button>
              <div class="flex-1"></div>
            </div>
            <div class="flex gap-3">
              <textarea
                v-model="inputMessage"
                @keydown.enter.exact.prevent="handleSend"
                placeholder="请输入您的健康咨询问题..."
                class="flex-1 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                rows="2"
                :disabled="isTyping"
              ></textarea>
              <button
                @click="handleSend"
                :disabled="!inputMessage.trim() || isTyping"
                class="px-6 py-3 bg-primary hover:opacity-90 text-white rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg v-if="!isTyping" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
                <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ isTyping ? '发送中...' : '发送' }}</span>
              </button>
            </div>
            <p class="text-xs text-gray-400 mt-2 text-center">
              提示：按 Enter 键快速发送
            </p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, computed } from 'vue'
import Login from './components/Login.vue'
import HealthRecord from './components/HealthRecord.vue'
import { streamMessage, getChats, createChat, deleteChat as deleteChatApi, logout, uploadAndDiagnose } from './api'

function parseMarkdown(text) {
  if (!text) return ''
  
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  
  html = html.replace(/^---$/gm, '<hr class="my-4 border-gray-200">')
  
  html = html.replace(/^####\s+(.+)$/gm, '<h4 class="text-base font-bold mb-2 mt-2 text-gray-800">$1</h4>')
  html = html.replace(/^###\s+(.+)$/gm, '<h3 class="text-lg font-bold mb-2 mt-3 text-gray-800">$1</h3>')
  html = html.replace(/^##\s+(.+)$/gm, '<h2 class="text-xl font-bold mb-2 mt-4 text-gray-800">$1</h2>')
  html = html.replace(/^#\s+(.+)$/gm, '<h1 class="text-2xl font-bold mb-3 mt-4 text-gray-800">$1</h1>')
  
  html = html.replace(/^([一-十]+)、\s*(.+)$/gm, '<h2 class="text-xl font-bold mb-2 mt-4 text-gray-800">$1、$2</h2>')
  
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
  html = html.replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
  
  html = html.replace(/「(.+?)」/g, '<span class="bg-gray-100 px-2 py-0.5 rounded text-gray-700">$1</span>')
  html = html.replace(/『(.+?)』/g, '<span class="bg-gray-100 px-2 py-0.5 rounded text-gray-700">$1</span>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
  
  html = html.replace(/^-\s+-\s+(.+)$/gm, '<li class="ml-8 mb-1">$1</li>')
  
  html = html.replace(/^-\s+(.+)$/gm, '<li class="ml-4 mb-1">$1</li>')
  html = html.replace(/^•\s+(.+)$/gm, '<li class="ml-4 mb-1">$1</li>')
  html = html.replace(/^\*\s+(.+)$/gm, '<li class="ml-4 mb-1">$1</li>')
  
  html = html.replace(/^(\d+)\.\s+(.+)$/gm, '<li class="ml-4 mb-1">$1. $2</li>')
  html = html.replace(/^(\d+)\、\s*(.+)$/gm, '<li class="ml-4 mb-1">$1、$2</li>')
  
  html = html.replace(/(<li[^>]*>.*?<\/li>)+/g, (match) => {
    if (match.includes('</li>')) {
      return `<ul class="list-disc mb-2">${match}</ul>`
    }
    return match
  })
  
  html = html.replace(/(?<!<\/li>)\n(?!<li)/g, '<br>')
  html = html.replace(/<\/li>\n(?=<li)/g, '</li>')
  
  html = html.replace(/(<h[1-4][^>]*>.*?<\/h[1-4]>)\s*<br>/g, '$1')
  html = html.replace(/<br>\s*<hr/g, '<hr')
  html = html.replace(/<hr[^>]*>\s*<br>/g, '<hr>')
  
  html = html.replace(/<li[^>]*>(\d+)\.\s*(.+?)<\/li>/g, '<li class="ml-4 mb-1">$1. $2</li>')
  
  return html
}

const isLoggedIn = ref(false)
const currentUser = ref(null)
const showUserPanel = ref(false)
const currentView = ref('chat')

const messages = ref([
  {
    id: 1,
    role: 'assistant',
    content: '您好！我是您的健康AI助手。请问有什么健康问题需要咨询吗？',
    timestamp: new Date()
  }
])
const inputMessage = ref('')
const isTyping = ref(false)
const messagesContainer = ref(null)

const chatHistory = ref([])
const selectedChatId = ref(null)

let messageId = 2

const currentChatTitle = computed(() => {
  const chat = chatHistory.value.find(c => c.id === selectedChatId.value)
  return chat ? (chat.chat_title || chat.title) : '新对话'
})

function formatTime(date) {
  return new Date(date).toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

function formatChatTime(date) {
  if (!date) return '刚刚'
  const now = new Date()
  const target = new Date(date)
  const diff = now.getTime() - target.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  return target.toLocaleDateString('zh-CN')
}

function formatDate(date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

async function handleSend() {
  const message = inputMessage.value.trim()
  if (!message || isTyping.value) return

  const history = messages.value.map(msg => ({
    role: msg.role,
    content: msg.content
  }))

  messages.value.push({
    id: messageId++,
    role: 'user',
    content: message,
    timestamp: new Date()
  })

  inputMessage.value = ''
  isTyping.value = true

  await nextTick()
  scrollToBottom()

  let aiMessageId = messageId++
  messages.value.push({
    id: aiMessageId,
    role: 'assistant',
    content: '',
    timestamp: new Date()
  })

  const abort = streamMessage(
    message,
    history,
    (chunk) => {
      const msgIndex = messages.value.findIndex(m => m.id === aiMessageId)
      if (msgIndex !== -1) {
        messages.value[msgIndex].content += chunk.content
        nextTick().then(scrollToBottom)
      }
    },
    (error) => {
      console.error('发送消息失败:', error)
      const msgIndex = messages.value.findIndex(m => m.id === aiMessageId)
      if (msgIndex !== -1) {
        messages.value[msgIndex].content = '很抱歉，服务暂时不可用，请稍后重试。'
      }
      isTyping.value = false
      abort()
    },
    () => {
      isTyping.value = false
      abort()
      updateChatHistory(message)
    },
    selectedChatId.value
  )
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function updateChatHistory(lastMessage) {
  const chat = chatHistory.value.find(c => c.id === selectedChatId.value)
  if (chat) {
    chat.last_message = lastMessage.length > 20 ? lastMessage.substring(0, 20) + '...' : lastMessage
    chat.updated_at = new Date()
  }
}

function toggleUserPanel() {
  showUserPanel.value = !showUserPanel.value
}

async function handleFileUpload(event) {
  const files = event.target.files
  if (!files || files.length === 0) return

  isTyping.value = true
  
  const filesArray = Array.from(files)
  
  for (let i = 0; i < filesArray.length; i++) {
    const file = filesArray[i]
    
    messages.value.push({
      id: messageId++,
      role: 'user',
      content: `📎 文件: ${file.name} (${formatFileSize(file.size)})`,
      timestamp: new Date(),
      file: {
        name: file.name,
        size: file.size,
        type: file.type
      }
    })
  }

  await nextTick()
  scrollToBottom()

  let aiMessageId = messageId++
  messages.value.push({
    id: aiMessageId,
    role: 'assistant',
    content: '',
    timestamp: new Date()
  })

  let abort
  try {
    abort = uploadAndDiagnose(
      filesArray,
      (chunk) => {
        const msgIndex = messages.value.findIndex(m => m.id === aiMessageId)
        if (msgIndex !== -1) {
          messages.value[msgIndex].content += chunk.content
          nextTick().then(scrollToBottom)
        }
      },
      (error) => {
        console.error('文件处理失败:', error)
        const msgIndex = messages.value.findIndex(m => m.id === aiMessageId)
        if (msgIndex !== -1) {
          messages.value[msgIndex].content = '很抱歉，文件处理失败，请稍后重试。'
        }
        isTyping.value = false
        if (abort) abort()
      },
      (chatId) => {
        isTyping.value = false
        if (abort) abort()
        if (chatId) {
          selectedChatId.value = chatId
          loadChats()
        }
        updateChatHistory(`上传并分析了 ${filesArray.length} 个文件`)
      }
    )
  } catch (error) {
    console.error('文件上传失败:', error)
    isTyping.value = false
    const msgIndex = messages.value.findIndex(m => m.id === aiMessageId)
    if (msgIndex !== -1) {
      messages.value[msgIndex].content = '很抱歉，文件上传失败，请稍后重试。'
    }
  }

  event.target.value = ''
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

async function handleLogout() {
  await logout()
  isLoggedIn.value = false
  currentUser.value = null
  showUserPanel.value = false
  chatHistory.value = []
  selectedChatId.value = null
}

function handleLoginSuccess(user) {
  currentUser.value = user
  isLoggedIn.value = true
  loadChats()
}

async function loadChats() {
  try {
    const chats = await getChats()
    chatHistory.value = chats
    if (chats.length > 0) {
      selectedChatId.value = chats[0].id
      await loadChatMessages(chats[0].id)
    }
  } catch (error) {
    console.error('加载聊天列表失败:', error)
  }
}

async function loadChatMessages(chatId) {
  try {
    const response = await fetch(`/api/chats/${chatId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    const data = await response.json()
    if (data.messages && data.messages.length > 0) {
      messages.value = data.messages.map((msg, index) => ({
        id: index + 1,
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp
      }))
    } else {
      messages.value = [{
        id: 1,
        role: 'assistant',
        content: '您好！我是您的健康AI助手。请问有什么健康问题需要咨询吗？',
        timestamp: new Date()
      }]
    }
    messageId = messages.value.length + 1
  } catch (error) {
    console.error('加载聊天消息失败:', error)
  }
}

async function newChat() {
  try {
    console.log('开始创建新对话')
    const token = localStorage.getItem('token')
    console.log('当前token:', token ? '存在' : '不存在')
    const chat = await createChat()
    console.log('创建新对话成功:', chat)
    currentView.value = 'chat'
    chatHistory.value.unshift(chat)
    selectedChatId.value = chat.id
    messages.value = [{
      id: 1,
      role: 'assistant',
      content: '您好！我是您的健康AI助手。请问有什么健康问题需要咨询吗？',
      timestamp: new Date()
    }]
    messageId = 2
  } catch (error) {
    console.error('创建聊天失败:', error)
    alert('创建对话失败: ' + (error.message || error))
  }
}

function selectChat(chat) {
  currentView.value = 'chat'
  selectedChatId.value = chat.id
  showUserPanel.value = false
  loadChatMessages(chat.id)
}

async function deleteChat() {
  if (!selectedChatId.value) return
  
  try {
    await deleteChatApi(selectedChatId.value)
    chatHistory.value = chatHistory.value.filter(c => c.id !== selectedChatId.value)
    if (chatHistory.value.length > 0) {
      selectedChatId.value = chatHistory.value[0].id
      await loadChatMessages(selectedChatId.value)
    } else {
      selectedChatId.value = null
    }
  } catch (error) {
    console.error('删除聊天失败:', error)
  }
}

async function startQuickChat(topic) {
  if (!selectedChatId.value) {
    await newChat()
  }
  inputMessage.value = topic
  await handleSend()
}

async function handleHealthDiagnose(chatId) {
  currentView.value = 'chat'
  selectedChatId.value = chatId
  await loadChatMessages(chatId)
  await loadChats()
}

async function checkAuth() {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  
  if (token && userStr) {
    try {
      currentUser.value = JSON.parse(userStr)
      isLoggedIn.value = true
      await loadChats()
    } catch (error) {
      console.error('验证失败:', error)
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      isLoggedIn.value = false
    }
  }
}

onMounted(() => {
  checkAuth()
})
</script>
