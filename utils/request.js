// HTTP请求封装 - 对接Django后端API
const BASE_URL = 'http://localhost:8000'

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('access_token')

    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          const data = res.data

          if (data.code !== undefined) {
            if (data.code === 200 || data.code === 201) {
              resolve(data)
            } else {
              let errorMsg = getErrorMessage(data)
              uni.showToast({ title: errorMsg, icon: 'none' })
              reject(data)
            }
          } else {
            resolve({ code: 200, data: data })
          }
        } else if (res.statusCode === 401) {
          if (options.url === '/api/users/login/') {
            let errorMsg = getErrorMessage(res.data)
            uni.showToast({ title: errorMsg, icon: 'none' })
            reject(res.data)
          } else {
            uni.removeStorageSync('access_token')
            uni.removeStorageSync('refresh_token')
            uni.removeStorageSync('user_info')
            uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
            setTimeout(() => {
              uni.redirectTo({ url: '/pages/login/login' })
            }, 1500)
            reject(new Error('登录已过期'))
          }
        } else {
          let errorMsg = getErrorMessage(res.data)
          uni.showToast({ title: errorMsg, icon: 'none' })
          reject(res.data)
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络错误，请检查网络连接', icon: 'none' })
        reject(err)
      }
    })
  })
}

function getErrorMessage(data) {
  if (!data) return '请求失败'

  if (data.errors) {
    const errors = data.errors
    const priorityFields = ['account', 'phone', 'password', 'confirm_password', 'new_password']
    for (const field of priorityFields) {
      if (errors[field] && errors[field].length > 0) {
        return errors[field][0]
      }
    }
    const firstKey = Object.keys(errors)[0]
    if (firstKey && errors[firstKey].length > 0) {
      return errors[firstKey][0]
    }
  }

  if (data.detail) {
    const detailMap = {
      '无法使用提供的认证信息登录': '账号或密码错误',
      'Authentication credentials were not provided.': '请先登录',
      'Invalid token.': '登录已过期，请重新登录'
    }
    return detailMap[data.detail] || data.detail
  }

  if (data.message) return data.message
  if (data.error) return data.error

  return '请求失败'
}

export default {
  get: (url, params = {}) => request({ url, method: 'GET', data: params }),
  post: (url, data = {}) => request({ url, method: 'POST', data }),
  put: (url, data = {}) => request({ url, method: 'PUT', data }),
  delete: (url) => request({ url, method: 'DELETE' })
}