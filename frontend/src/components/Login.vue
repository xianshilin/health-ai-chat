<template>
  <div class="min-h-screen flex items-center relative overflow-hidden">
    <div class="absolute inset-0">
      <img 
        src="/src/images/IMG_20260508_210035.jpg" 
        alt="健康背景" 
        class="w-full h-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-r from-white/60 via-blue-50/50 to-blue-100/40"></div>
    </div>

    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute top-1/4 right-12 w-24 h-24 border-2 border-blue-400/40 rounded-full flex items-center justify-center">
        <svg class="w-10 h-10 text-blue-400/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
        </svg>
      </div>
      <div class="absolute bottom-1/4 left-16 w-16 h-16 border-2 border-blue-400/30 rounded-lg flex items-center justify-center">
        <svg class="w-8 h-8 text-blue-400/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
        </svg>
      </div>
      <div class="absolute top-1/3 left-1/4 w-14 h-14 border-2 border-blue-300/20 rounded-lg flex items-center justify-center">
        <svg class="w-6 h-6 text-blue-400/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
        </svg>
      </div>
      <div class="absolute bottom-1/3 right-1/4 w-12 h-12 border-2 border-blue-300/20 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-blue-400/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
      <div class="absolute top-1/2 right-1/3 w-10 h-10 border-2 border-blue-300/20 rounded-lg flex items-center justify-center">
        <svg class="w-4 h-4 text-blue-400/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
      <div class="absolute top-20 left-1/3 w-8 h-8 border-2 border-blue-300/20 rounded-lg flex items-center justify-center">
        <svg class="w-4 h-4 text-blue-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
        </svg>
      </div>
      <div class="absolute bottom-20 right-1/5 w-16 h-16 border-2 border-blue-300/20 rounded-lg flex items-center justify-center">
        <svg class="w-6 h-6 text-blue-400/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0L12 6m-5 5h10m-2 0v5m-1.414-9.414a2 2 0 112.828 2.828L12.828 15H11v-5z"/>
        </svg>
      </div>
      <div class="absolute top-1/4 left-16 w-12 h-12 border-2 border-blue-300/15 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-blue-400/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
        </svg>
      </div>
    </div>

    <div class="flex-1 flex items-center justify-center px-12">
      <div class="flex flex-col items-center">
        <div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg flex items-center justify-center mb-4 border-4 border-white/80">
          <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 12l2 2m0 0l2-2m-2 2v-2"/>
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-gray-800">健康AI助手</h1>
      </div>
    </div>

    <div class="flex-1 flex items-center justify-center pr-20">
      <div class="w-full max-w-sm bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-8">
        <h2 class="text-lg font-semibold text-gray-800 mb-1">{{ isRegister ? '用户注册' : '用户登录' }}</h2>
        <p class="text-sm text-gray-500 mb-6">{{ isRegister ? '创建新账号' : '欢迎回来' }}</p>

        <div class="space-y-4">
          <div v-if="isRegister">
            <input 
              v-model="form.username"
              type="text"
              placeholder="请输入用户名"
              class="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <input 
              v-model="form.email"
              type="email"
              placeholder="请输入邮箱"
              class="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <input 
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              class="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div v-if="isRegister">
            <input 
              v-model="form.confirmPassword"
              type="password"
              placeholder="请确认密码"
              class="w-full px-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <p v-if="errorMessage" class="text-red-500 text-sm mt-4">{{ errorMessage }}</p>

        <button 
          @click="handleSubmit"
          :disabled="isLoading"
          class="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isLoading ? (isRegister ? '注册中...' : '登录中...') : (isRegister ? '注册' : '登录') }}
        </button>

        <p class="text-xs text-gray-400 text-center mt-4">
          {{ isRegister ? '已有账号？' : '还没有账号？' }}
          <button @click="toggleMode" class="text-blue-500 hover:text-blue-700">
            {{ isRegister ? '立即登录' : '立即注册' }}
          </button>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { login, register } from '../api'

const emit = defineEmits(['login-success'])

const isRegister = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

function toggleMode() {
  isRegister.value = !isRegister.value
  errorMessage.value = ''
  form.username = ''
  form.email = ''
  form.password = ''
  form.confirmPassword = ''
}

async function handleSubmit() {
  errorMessage.value = ''

  if (isRegister.value) {
    if (!form.username || !form.email || !form.password) {
      errorMessage.value = '请填写完整的注册信息'
      return
    }
    if (form.password !== form.confirmPassword) {
      errorMessage.value = '两次输入的密码不一致'
      return
    }
  } else {
    if (!form.email || !form.password) {
      errorMessage.value = '请填写邮箱和密码'
      return
    }
  }

  isLoading.value = true

  try {
    if (isRegister.value) {
      await register(form.username, form.email, form.password)
      alert('注册成功！请登录')
      toggleMode()
    } else {
      const result = await login(form.email, form.password)
      localStorage.setItem('token', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))
      emit('login-success', result.user)
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.error || error.message || (isRegister.value ? '注册失败' : '登录失败')
  } finally {
    isLoading.value = false
  }
}
</script>
