import request from './request.js'

export const auth = {
  // 登录（调用后端API）
  async login(credentials) {
    try {
      const res = await request.post('/api/users/login/', {
        account: credentials.account,
        password: credentials.password
      })

      const data = res.data
      uni.setStorageSync('access_token', data.access)
      uni.setStorageSync('refresh_token', data.refresh)
      uni.setStorageSync('user_info', JSON.stringify(data.user))

      return data
    } catch (e) {
      throw e
    }
  },

  // 注册（调用后端API）
  async register(data) {
    return await request.post('/api/users/register/', {
      account: data.account,
      phone: data.phone,
      password: data.password,
      confirm_password: data.confirm_password
    })
  },

  // 忘记密码（调用后端API）
  async forgotPassword(data) {
    return await request.post('/api/users/forgot/', {
      account: data.account,
      phone: data.phone,
      new_password: data.new_password,
      confirm_password: data.confirm_password
    })
  },

  // 退出
  logout() {
    uni.removeStorageSync('access_token')
    uni.removeStorageSync('refresh_token')
    uni.removeStorageSync('user_info')
    uni.removeStorageSync('remember_account')
  },

  // 获取用户信息
  getUser() {
    const user = uni.getStorageSync('user_info')
    return user ? JSON.parse(user) : null
  },

  // 是否已登录
  isLoggedIn() {
    return !!uni.getStorageSync('access_token')
  },

  // 是否管理员
  isAdmin() {
    const user = this.getUser()
    return user?.role === 'admin'
  },

  // 是否普通用户
  isUser() {
    const user = this.getUser()
    return user?.role === 'user'
  },

  // 记住账号
  setRemember(account) {
    uni.setStorageSync('remember_account', account)
  },

  getRemember() {
    return uni.getStorageSync('remember_account')
  },

  clearRemember() {
    uni.removeStorageSync('remember_account')
  },

  // 获取Token
  getToken() {
    return uni.getStorageSync('access_token')
  }
}
