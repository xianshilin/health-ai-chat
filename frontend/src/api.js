import axios from 'axios'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000') + '/api'

function getToken() {
  return localStorage.getItem('token')
}

function createAxiosInstance() {
  const instance = axios.create({
    baseURL: BASE_URL
  })
  
  instance.interceptors.request.use(config => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })
  
  return instance
}

export async function login(email, password) {
  const response = await axios.post(`${BASE_URL}/auth/login`, { email, password })
  return response.data
}

export async function register(username, email, password) {
  const response = await axios.post(`${BASE_URL}/auth/register`, { username, email, password })
  return response.data
}

export async function getCurrentUser() {
  if (!getToken()) return null
  
  const instance = createAxiosInstance()
  const response = await instance.get(`${BASE_URL}/auth/me`)
  return response.data
}

export async function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export async function sendMessage(message, history = [], chatId = null) {
  const instance = createAxiosInstance()
  const response = await instance.post(`${BASE_URL}/chat`, { message, history, chatId })
  return response.data
}

export function streamMessage(message, history = [], onMessage, onError, onDone, chatId = null) {
  const token = getToken()
  const xhr = new XMLHttpRequest()
  xhr.open('POST', `${BASE_URL}/chat/stream`, true)
  xhr.setRequestHeader('Content-Type', 'application/json')
  xhr.setRequestHeader('Accept', 'text/event-stream')
  if (token) {
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  }

  let buffer = ''
  let lastProcessedPos = 0
  let isDone = false
  
  xhr.onprogress = () => {
    const newData = xhr.responseText.substring(lastProcessedPos)
    lastProcessedPos = xhr.responseText.length
    buffer += newData
    const lines = buffer.split('\n\n')
    
    for (let i = 0; i < lines.length - 1; i++) {
      const line = lines[i].trim()
      if (line.startsWith('data: ')) {
        try {
          const dataStr = line.slice(6)
          if (dataStr === '[DONE]') {
            isDone = true
            onDone?.()
            return
          }
          const data = JSON.parse(dataStr)
          if (data.error) {
            onError?.(data.error)
          } else {
            onMessage?.(data)
          }
        } catch (e) {
          console.error('解析SSE消息失败:', e)
        }
      }
    }
    
    buffer = lines[lines.length - 1] || ''
  }

  xhr.onload = () => {
    if (xhr.status !== 200) {
      onError?.(xhr.statusText)
    } else if (!isDone) {
      onDone?.()
    }
  }

  xhr.onerror = () => {
    onError?.(xhr.statusText)
  }

  xhr.send(JSON.stringify({ message, history, chatId }))

  return () => {
    xhr.abort()
  }
}

export async function getChats() {
  const instance = createAxiosInstance()
  const response = await instance.get(`${BASE_URL}/chats`)
  return response.data
}

export async function createChat() {
  const instance = createAxiosInstance()
  console.log('发送请求到:', `${BASE_URL}/chats`)
  const response = await instance.post(`${BASE_URL}/chats`)
  console.log('响应:', response.data)
  return response.data
}

export async function getChat(chatId) {
  const instance = createAxiosInstance()
  const response = await instance.get(`${BASE_URL}/chats/${chatId}`)
  return response.data
}

export async function deleteChat(chatId) {
  const instance = createAxiosInstance()
  const response = await instance.delete(`${BASE_URL}/chats/${chatId}`)
  return response.data
}

export async function checkHealth() {
  const response = await axios.get(`${BASE_URL}/health`)
  return response.data
}

export async function getHealthRecord() {
  const instance = createAxiosInstance()
  const response = await instance.get(`${BASE_URL}/health-record`)
  return response.data
}

export async function saveHealthRecord(data) {
  const instance = createAxiosInstance()
  const response = await instance.post(`${BASE_URL}/health-record`, data)
  return response.data
}

export async function diagnoseHealthRecord() {
  const instance = createAxiosInstance()
  const response = await instance.post(`${BASE_URL}/health-record/diagnose`)
  return response.data
}

export function uploadAndDiagnose(files, onMessage, onError, onDone) {
  const token = getToken()
  const xhr = new XMLHttpRequest()
  const formData = new FormData()
  
  files.forEach(file => {
    formData.append('files', file)
  })
  
  xhr.open('POST', `${BASE_URL}/upload`, true)
  xhr.setRequestHeader('Accept', 'text/event-stream')
  if (token) {
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  }

  let buffer = ''
  let lastProcessedPos = 0
  let isDone = false
  let chatId = null
  
  xhr.onprogress = () => {
    const newData = xhr.responseText.substring(lastProcessedPos)
    lastProcessedPos = xhr.responseText.length
    buffer += newData
    const lines = buffer.split('\n\n')
    
    for (let i = 0; i < lines.length - 1; i++) {
      const line = lines[i].trim()
      if (line.startsWith('data: ')) {
        try {
          const dataStr = line.slice(6)
          if (dataStr === '[DONE]') {
            isDone = true
            onDone?.(chatId)
            return
          }
          const data = JSON.parse(dataStr)
          if (data.type === 'chatId') {
            chatId = data.chatId
          } else if (data.error) {
            onError?.(data.error)
          } else {
            onMessage?.(data)
          }
        } catch (e) {
          console.error('解析SSE消息失败:', e)
        }
      }
    }
    
    buffer = lines[lines.length - 1] || ''
  }

  xhr.onload = () => {
    if (xhr.status !== 200) {
      onError?.(xhr.statusText)
    } else if (!isDone) {
      onDone?.(chatId)
    }
  }

  xhr.onerror = () => {
    onError?.(xhr.statusText)
  }

  xhr.send(formData)

  return () => {
    xhr.abort()
  }
}
