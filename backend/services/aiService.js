const axios = require('axios')

const DOUBAN_API_KEY = process.env.DOUBAN_API_KEY
const DOUBAN_API_URL = process.env.DOUBAN_API_URL

function createAiService() {
  async function chat(message, history = []) {
    const messages = [
      { role: 'system', content: '你是一个专业的健康AI助手，专注于回答用户的健康咨询问题。请用亲切、专业的语言回答。' },
      ...history,
      { role: 'user', content: message }
    ]

    try {
      const response = await axios.post(DOUBAN_API_URL, {
        model: 'doubao-seed-2-0-code-preview-260215',
        messages: messages,
        temperature: 0.7,
        max_tokens: 2048
      }, {
        headers: {
          'Authorization': `Bearer ${DOUBAN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.choices && response.data.choices.length > 0) {
        return { content: response.data.choices[0].message.content }
      }
      throw new Error('Invalid response from AI API')
    } catch (error) {
      console.error('AI API error:', error.response?.data || error.message)
      throw new Error('AI服务暂时不可用，请稍后重试')
    }
  }

  async function streamChat(message, history = [], onData) {
    const messages = [
      { role: 'system', content: '你是一个专业的健康AI助手，专注于回答用户的健康咨询问题。请用亲切、专业的语言回答。' },
      ...history,
      { role: 'user', content: message }
    ]

    const url = `${DOUBAN_API_URL}?stream=true`
    
    return new Promise((resolve, reject) => {
      const axiosConfig = {
        method: 'post',
        url: url,
        data: {
          model: 'doubao-seed-2-0-code-preview-260215',
          messages: messages,
          temperature: 0.7,
          max_tokens: 2048,
          stream: true
        },
        headers: {
          'Authorization': `Bearer ${DOUBAN_API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream'
        },
        responseType: 'stream'
      }

      axios(axiosConfig)
        .then(response => {
          let buffer = ''
          
          response.data.on('data', (chunk) => {
            buffer += chunk.toString('utf8')
            
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''
            
            for (const line of lines) {
              if (line.trim()) {
                try {
                  if (line.startsWith('data: ')) {
                    const dataStr = line.substring(6)
                    if (dataStr === '[DONE]') {
                      resolve()
                      return
                    }
                    const data = JSON.parse(dataStr)
                    if (data.choices && data.choices[0] && data.choices[0].delta?.content) {
                      onData({ content: data.choices[0].delta.content })
                    }
                  }
                } catch (e) {
                  console.error('Parse error:', e)
                }
              }
            }
          })
          
          response.data.on('end', () => {
            resolve()
          })
          
          response.data.on('error', (err) => {
            reject(err)
          })
        })
        .catch(err => {
          reject(err)
        })
    })
  }

  return {
    chat,
    streamChat
  }
}

module.exports = {
  createAiService
}
