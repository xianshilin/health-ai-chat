<template>
  <div class="flex-1 p-6 overflow-y-auto relative">
    <Transition name="slide-down">
      <div v-if="showToast" class="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        <span class="font-medium">健康记录保存成功！</span>
        <button @click="showToast = false" class="ml-2 hover:bg-white/20 rounded p-1">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
    </Transition>
    
    <div class="max-w-3xl mx-auto">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-xl font-bold text-gray-800">个人健康记录</h2>
          <p class="text-sm text-gray-500 mt-1">管理您的健康信息，为AI诊断提供依据</p>
        </div>
        <button
          @click="handleDiagnose"
          :disabled="isDiagnosing"
          class="px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <svg v-if="!isDiagnosing" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>{{ isDiagnosing ? '诊断中...' : '发送诊断' }}</span>
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">身高 (cm)</label>
            <input
              v-model.number="formData.height"
              type="number"
              class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="请输入身高"
            />
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">体重 (kg)</label>
            <input
              v-model.number="formData.weight"
              type="number"
              class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="请输入体重"
            />
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">血型</label>
            <select
              v-model="formData.blood_type"
              class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="">请选择血型</option>
              <option value="A">A型</option>
              <option value="B">B型</option>
              <option value="AB">AB型</option>
              <option value="O">O型</option>
            </select>
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">体温 (°C)</label>
            <input
              v-model.number="formData.body_temperature"
              type="number"
              step="0.1"
              class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="请输入体温"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">血压 (mmHg)</label>
            <div class="flex gap-2">
              <input
                v-model.number="formData.blood_pressure_systolic"
                type="number"
                class="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="收缩压"
              />
              <span class="self-center text-gray-400">/</span>
              <input
                v-model.number="formData.blood_pressure_diastolic"
                type="number"
                class="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder="舒张压"
              />
            </div>
          </div>
          <div class="bg-gray-50 rounded-xl p-4">
            <label class="text-xs text-gray-500 block mb-1">心率 (次/分钟)</label>
            <input
              v-model.number="formData.heart_rate"
              type="number"
              class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="请输入心率"
            />
          </div>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">过敏史</label>
          <textarea
            v-model="formData.allergies"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请输入您的过敏史，如药物过敏、食物过敏等"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">慢性病史</label>
          <textarea
            v-model="formData.chronic_diseases"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请输入您的慢性病史，如高血压、糖尿病等"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">当前用药</label>
          <textarea
            v-model="formData.medications"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请输入您当前正在服用的药物"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">手术史</label>
          <textarea
            v-model="formData.surgery_history"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请输入您的手术史，包括手术时间和类型"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">家族病史</label>
          <textarea
            v-model="formData.family_medical_history"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请输入您的家族病史，如直系亲属的疾病"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">生活习惯</label>
          <textarea
            v-model="formData.lifestyle"
            rows="2"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请描述您的生活习惯，如饮食、运动、作息等"
          ></textarea>
        </div>

        <div>
          <label class="text-sm font-medium text-gray-700 block mb-2">当前症状</label>
          <textarea
            v-model="formData.symptoms"
            rows="3"
            class="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            placeholder="请描述您当前的身体症状或不适"
          ></textarea>
        </div>

        <div class="flex gap-3 pt-4">
          <button
            @click="handleSave"
            :disabled="isSaving"
            class="flex-1 px-6 py-3 bg-primary text-white rounded-xl font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <svg v-if="!isSaving" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/>
            </svg>
            <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ isSaving ? '保存中...' : '保存记录' }}</span>
          </button>
          <button
            @click="handleReset"
            class="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-all"
          >
            重置
          </button>
        </div>
      </div>

      <div v-if="saveSuccess" class="mt-4 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
        <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        <span class="text-green-700">健康记录保存成功！</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { getHealthRecord, saveHealthRecord, diagnoseHealthRecord } from '../api'

const emit = defineEmits(['diagnose'])

const formData = reactive({
  height: '',
  weight: '',
  blood_type: '',
  blood_pressure_systolic: '',
  blood_pressure_diastolic: '',
  heart_rate: '',
  body_temperature: '',
  allergies: '',
  chronic_diseases: '',
  medications: '',
  surgery_history: '',
  family_medical_history: '',
  lifestyle: '',
  symptoms: ''
})

const isSaving = ref(false)
const isDiagnosing = ref(false)
const saveSuccess = ref(false)
const showToast = ref(false)

async function loadHealthRecord() {
  try {
    const record = await getHealthRecord()
    if (record) {
      Object.keys(formData).forEach(key => {
        if (record[key] !== null && record[key] !== undefined) {
          formData[key] = record[key]
        }
      })
    }
  } catch (error) {
    console.error('加载健康记录失败:', error)
  }
}

async function handleSave() {
  isSaving.value = true
  saveSuccess.value = false
  showToast.value = false
  
  try {
    const data = {}
    Object.keys(formData).forEach(key => {
      if (formData[key] !== '' && formData[key] !== null && formData[key] !== undefined) {
        data[key] = formData[key]
      }
    })
    
    await saveHealthRecord(data)
    saveSuccess.value = true
    showToast.value = true
    
    setTimeout(() => {
      saveSuccess.value = false
      showToast.value = false
    }, 3000)
  } catch (error) {
    console.error('保存健康记录失败:', error)
    alert('保存失败: ' + (error.response?.data?.error || error.message))
  } finally {
    isSaving.value = false
  }
}

function handleReset() {
  Object.keys(formData).forEach(key => {
    formData[key] = ''
  })
}

async function handleDiagnose() {
  isDiagnosing.value = true
  
  try {
    await handleSave()
    
    const result = await diagnoseHealthRecord()
    emit('diagnose', result.chatId)
  } catch (error) {
    console.error('诊断失败:', error)
    alert('诊断失败: ' + (error.response?.data?.error || error.message))
  } finally {
    isDiagnosing.value = false
  }
}

onMounted(() => {
  loadHealthRecord()
})
</script>
