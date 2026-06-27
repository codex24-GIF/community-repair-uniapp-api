<template>
  <view class="login-container">
    <view class="login-header">
      <text class="login-title">社区便民报修</text>
      <text class="login-subtitle">欢迎使用社区维修服务平台</text>
    </view>

    <view class="login-card">
      <!-- 角色选择 -->
      <view class="role-selector">
        <view 
          class="role-btn" 
          :class="{ active: role === 'user' }"
          @click="role = 'user'"
        >
          <view class="role-icon" :class="{ active: role === 'user' }">
            <text>居</text>
          </view>
          <text class="role-name">居民用户</text>
          <text class="role-desc">提交报修、查看进度</text>
        </view>
        <view 
          class="role-btn" 
          :class="{ active: role === 'admin' }"
          @click="role = 'admin'"
        >
          <view class="role-icon" :class="{ active: role === 'admin' }">
            <text>管</text>
          </view>
          <text class="role-name">物业管理员</text>
          <text class="role-desc">处理报修、管理工单</text>
        </view>
      </view>

      <!-- 登录/注册/忘记密码切换 -->
      <view class="login-tabs">
        <view 
          class="login-tab" 
          :class="{ active: mode === 'login' }"
          @click="mode = 'login'"
        >
          <text>登录</text>
        </view>
        <view 
          class="login-tab" 
          :class="{ active: mode === 'register' }"
          @click="mode = 'register'"
          v-if="role === 'user'"
        >
          <text>注册</text>
        </view>
        <view 
          class="login-tab" 
          :class="{ active: mode === 'forgot' }"
          @click="mode = 'forgot'"
          v-if="role === 'user'"
        >
          <text>忘记密码</text>
        </view>
      </view>

      <!-- 登录表单 -->
      <view class="login-form" v-if="mode === 'login'">
        <view class="form-item">
          <text class="form-label">账号</text>
          <input 
            class="form-input" 
            v-model="loginForm.account" 
            placeholder="请输入账号"
            @input="clearError('loginAccount')"
          />
          <text class="error-text" v-if="errors.loginAccount">{{ errors.loginAccount }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">密码</text>
          <input 
            class="form-input" 
            v-model="loginForm.password" 
            type="password"
            placeholder="请输入密码"
            @input="clearError('loginPassword')"
          />
          <text class="error-text" v-if="errors.loginPassword">{{ errors.loginPassword }}</text>
        </view>

        <view class="remember-row" v-if="role === 'user'">
          <view class="remember-check" @click="loginForm.remember = !loginForm.remember">
            <view class="check-box" :class="{ checked: loginForm.remember }">
              <text v-if="loginForm.remember">✓</text>
            </view>
            <text class="remember-text">记住账号</text>
          </view>
        </view>

        <button class="btn-login" @click="handleLogin" :disabled="loading">
          <text>{{ loading ? '登录中...' : (role === 'admin' ? '管理员登录' : '登录') }}</text>
        </button>
      </view>

      <!-- 注册表单 -->
      <view class="login-form" v-if="mode === 'register' && role === 'user'">
        <view class="form-item">
          <text class="form-label">账号</text>
          <input 
            class="form-input" 
            v-model="registerForm.account" 
            placeholder="1-11位字母数字"
            maxlength="20"
            @input="clearError('regAccount')"
          />
          <text class="error-text" v-if="errors.regAccount">{{ errors.regAccount }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">手机号</text>
          <input 
            class="form-input" 
            v-model="registerForm.phone" 
            type="number"
            maxlength="11"
            placeholder="11位手机号"
            @input="clearError('regPhone')"
          />
          <text class="error-text" v-if="errors.regPhone">{{ errors.regPhone }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">密码</text>
          <input 
            class="form-input" 
            v-model="registerForm.password" 
            type="password"
            placeholder="6-20位密码"
            maxlength="20"
            @input="clearError('regPassword')"
          />
          <text class="error-text" v-if="errors.regPassword">{{ errors.regPassword }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">确认密码</text>
          <input 
            class="form-input" 
            v-model="registerForm.confirmPassword" 
            type="password"
            placeholder="再次输入密码"
            @input="clearError('regConfirm')"
          />
          <text class="error-text" v-if="errors.regConfirm">{{ errors.regConfirm }}</text>
        </view>

        <button class="btn-login" @click="handleRegister" :disabled="loading">
          <text>{{ loading ? '注册中...' : '注册账号' }}</text>
        </button>
      </view>

      <!-- 忘记密码表单 -->
      <view class="login-form" v-if="mode === 'forgot' && role === 'user'">
        <view class="form-item">
          <text class="form-label">账号</text>
          <input 
            class="form-input" 
            v-model="forgotForm.account" 
            placeholder="请输入要找回的账号"
            @input="clearError('forgotAccount')"
          />
          <text class="error-text" v-if="errors.forgotAccount">{{ errors.forgotAccount }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">手机号</text>
          <input 
            class="form-input" 
            v-model="forgotForm.phone" 
            type="number"
            maxlength="11"
            placeholder="请输入注册时的手机号"
            @input="clearError('forgotPhone')"
          />
          <text class="error-text" v-if="errors.forgotPhone">{{ errors.forgotPhone }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">新密码</text>
          <input 
            class="form-input" 
            v-model="forgotForm.newPassword" 
            type="password"
            placeholder="请输入新密码（6-20位）"
            maxlength="20"
            @input="clearError('forgotPassword')"
          />
          <text class="error-text" v-if="errors.forgotPassword">{{ errors.forgotPassword }}</text>
        </view>

        <view class="form-item">
          <text class="form-label">确认新密码</text>
          <input 
            class="form-input" 
            v-model="forgotForm.confirmPassword" 
            type="password"
            placeholder="再次输入新密码"
            @input="clearError('forgotConfirm')"
          />
          <text class="error-text" v-if="errors.forgotConfirm">{{ errors.forgotConfirm }}</text>
        </view>

        <button class="btn-login" @click="handleForgot" :disabled="loading">
          <text>{{ loading ? '处理中...' : '重置密码' }}</text>
        </button>

        <text class="hint-text">验证账号和手机号后即可重置密码</text>
      </view>
    </view>
  </view>
</template>

<script>
import { auth } from '@/utils/auth.js'

export default {
  data() {
    return {
      role: 'user',
      mode: 'login',
      loading: false,
      loginForm: {
        account: '',
        password: '',
        remember: true
      },
      registerForm: {
        account: '',
        phone: '',
        password: '',
        confirmPassword: ''
      },
      forgotForm: {
        account: '',
        phone: '',
        newPassword: '',
        confirmPassword: ''
      },
      errors: {
        loginAccount: '',
        loginPassword: '',
        regAccount: '',
        regPhone: '',
        regPassword: '',
        regConfirm: '',
        forgotAccount: '',
        forgotPhone: '',
        forgotPassword: '',
        forgotConfirm: ''
      }
    }
  },

  onLoad() {
    const remembered = auth.getRemember()
    if (remembered) {
      this.loginForm.account = remembered
      this.loginForm.remember = true
    }
  },

  methods: {
    clearError(field) {
      this.errors[field] = ''
    },

    redirectByRole() {
      if (auth.isAdmin()) {
        uni.redirectTo({ url: '/pages/admin/index' })
      } else {
        uni.redirectTo({ url: '/pages/user/index' })
      }
    },

    validateLogin() {
      let valid = true
      this.errors = { loginAccount: '', loginPassword: '', regAccount: '', regPhone: '', regPassword: '', regConfirm: '', forgotAccount: '', forgotPhone: '', forgotPassword: '', forgotConfirm: '' }
      if (!this.loginForm.account.trim()) {
        this.errors.loginAccount = '请输入账号'
        valid = false
      }
      if (!this.loginForm.password.trim()) {
        this.errors.loginPassword = '请输入密码'
        valid = false
      } else if (this.loginForm.password.length < 6) {
        this.errors.loginPassword = '密码至少6位'
        valid = false
      }
      return valid
    },

    validateRegister() {
      let valid = true
      this.errors = { loginAccount: '', loginPassword: '', regAccount: '', regPhone: '', regPassword: '', regConfirm: '', forgotAccount: '', forgotPhone: '', forgotPassword: '', forgotConfirm: '' }
      if (!this.registerForm.account.trim()) {
        this.errors.regAccount = '请输入账号'
        valid = false
      } else if (!/^[a-zA-Z0-9]{1,11}$/.test(this.registerForm.account)) {
        this.errors.regAccount = '账号需1-11位字母数字'
        valid = false
      }
      if (!this.registerForm.phone.trim()) {
        this.errors.regPhone = '请输入手机号'
        valid = false
      } else if (!/^1[3-9]\d{9}$/.test(this.registerForm.phone)) {
        this.errors.regPhone = '请输入正确的11位手机号'
        valid = false
      }
      if (!this.registerForm.password.trim()) {
        this.errors.regPassword = '请输入密码'
        valid = false
      } else if (this.registerForm.password.length < 6) {
        this.errors.regPassword = '密码至少6位'
        valid = false
      }
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        this.errors.regConfirm = '两次密码不一致'
        valid = false
      }
      return valid
    },

    validateForgot() {
      let valid = true
      this.errors = { loginAccount: '', loginPassword: '', regAccount: '', regPhone: '', regPassword: '', regConfirm: '', forgotAccount: '', forgotPhone: '', forgotPassword: '', forgotConfirm: '' }
      if (!this.forgotForm.account.trim()) {
        this.errors.forgotAccount = '请输入账号'
        valid = false
      }
      if (!this.forgotForm.phone.trim()) {
        this.errors.forgotPhone = '请输入手机号'
        valid = false
      } else if (!/^1[3-9]\d{9}$/.test(this.forgotForm.phone)) {
        this.errors.forgotPhone = '请输入正确的11位手机号'
        valid = false
      }
      if (!this.forgotForm.newPassword.trim()) {
        this.errors.forgotPassword = '请输入新密码'
        valid = false
      } else if (this.forgotForm.newPassword.length < 6) {
        this.errors.forgotPassword = '密码至少6位'
        valid = false
      }
      if (this.forgotForm.newPassword !== this.forgotForm.confirmPassword) {
        this.errors.forgotConfirm = '两次密码不一致'
        valid = false
      }
      return valid
    },

    async handleLogin() {
      if (!this.validateLogin()) return
      this.loading = true

      try {
        const res = await auth.login({
          account: this.loginForm.account,
          password: this.loginForm.password
        })

        // 检查角色是否匹配
        if (this.role === 'admin' && res.user.role !== 'admin') {
          uni.showToast({ title: '非管理员账号', icon: 'none' })
          auth.logout()
          this.loading = false
          return
        }

        if (this.role === 'user' && res.user.role !== 'user') {
          uni.showToast({ title: '请使用管理员入口登录', icon: 'none' })
          auth.logout()
          this.loading = false
          return
        }

        // 记住账号
        if (this.role === 'user' && this.loginForm.remember) {
          auth.setRemember(this.loginForm.account)
        } else if (this.role === 'user') {
          auth.clearRemember()
        }

        uni.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => { this.redirectByRole() }, 1000)
      } catch (e) {
        console.error('登录失败', e)
      } finally {
        this.loading = false
      }
    },

    async handleRegister() {
      if (!this.validateRegister()) return
      this.loading = true

      try {
        await auth.register({
          account: this.registerForm.account,
          phone: this.registerForm.phone,
          password: this.registerForm.password,
          confirm_password: this.registerForm.confirmPassword
        })

        uni.showToast({ title: '注册成功', icon: 'success' })
        setTimeout(() => {
          this.mode = 'login'
          this.loginForm.account = this.registerForm.account
          this.loginForm.password = ''
        }, 1000)
      } catch (e) {
        console.error('注册失败', e)
      } finally {
        this.loading = false
      }
    },

    async handleForgot() {
      if (!this.validateForgot()) return
      this.loading = true

      try {
        await auth.forgotPassword({
          account: this.forgotForm.account,
          phone: this.forgotForm.phone,
          new_password: this.forgotForm.newPassword,
          confirm_password: this.forgotForm.confirmPassword
        })

        uni.showToast({ title: '密码重置成功', icon: 'success' })
        setTimeout(() => {
          this.mode = 'login'
          this.loginForm.account = this.forgotForm.account
          this.loginForm.password = ''
        }, 1000)
      } catch (e) {
        console.error('重置失败', e)
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1677ff 0%, #36cfc9 50%, #52c41a 100%);
  padding: 80rpx 40rpx 60rpx;
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  top: -120rpx;
  right: -120rpx;
  width: 450rpx;
  height: 450rpx;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  animation: float 8s ease-in-out infinite;
}

.login-container::after {
  content: '';
  position: absolute;
  bottom: -100rpx;
  left: -100rpx;
  width: 350rpx;
  height: 350rpx;
  background: rgba(255,255,255,0.08);
  border-radius: 50%;
  animation: float 10s ease-in-out infinite reverse;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(30rpx, -30rpx); }
}

.login-header {
  text-align: center;
  margin-bottom: 70rpx;
  position: relative;
  z-index: 1;
}

.login-title {
  display: block;
  font-size: 60rpx;
  font-weight: 800;
  color: #fff;
  margin-bottom: 20rpx;
  letter-spacing: 6rpx;
  text-shadow: 0 4rpx 12rpx rgba(0,0,0,0.15);
}

.login-subtitle {
  display: block;
  font-size: 28rpx;
  color: rgba(255,255,255,0.9);
  font-weight: 400;
}

.login-card {
  background: rgba(255,255,255,0.96);
  border-radius: 32rpx;
  padding: 48rpx 36rpx;
  box-shadow: 0 12rpx 48rpx rgba(0,0,0,0.15);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(20rpx);
  border: 2rpx solid rgba(255,255,255,0.4);
}

.role-selector {
  display: flex;
  gap: 24rpx;
  margin-bottom: 44rpx;
}

.role-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx 20rpx;
  background: #f5f7fa;
  border-radius: 20rpx;
  border: 3rpx solid transparent;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.role-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4rpx;
  background: transparent;
  transition: all 0.3s ease;
}

.role-btn:active {
  transform: scale(0.97);
}

.role-btn.active {
  background: #e6f4ff;
  border-color: #1677ff;
  box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.12);
}

.role-btn.active::before {
  background: linear-gradient(90deg, #1677ff, #36cfc9);
}

.role-icon {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
  transition: all 0.3s ease;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
}

.role-icon.active {
  background: linear-gradient(135deg, #1677ff, #36cfc9);
  box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.3);
  transform: translateY(-4rpx);
}

.role-icon text {
  font-size: 32rpx;
  color: #8c8c8c;
  font-weight: 700;
  transition: all 0.3s ease;
}

.role-icon.active text {
  color: #fff;
}

.role-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1f1f1f;
  margin-bottom: 8rpx;
}

.role-desc {
  font-size: 22rpx;
  color: #8c8c8c;
  font-weight: 500;
}

.login-tabs {
  display: flex;
  margin-bottom: 40rpx;
  border-bottom: 2rpx solid #f0f0f0;
  position: relative;
}

.login-tab {
  flex: 1;
  text-align: center;
  padding: 24rpx 0;
  font-size: 30rpx;
  color: #8c8c8c;
  position: relative;
  transition: all 0.3s ease;
  font-weight: 500;
}

.login-tab.active {
  color: #1677ff;
  font-weight: 700;
}

.login-tab.active::after {
  content: '';
  position: absolute;
  bottom: -2rpx;
  left: 25%;
  width: 50%;
  height: 4rpx;
  background: linear-gradient(90deg, #1677ff, #36cfc9);
  border-radius: 2rpx;
  animation: tabSlide 0.3s ease;
}

@keyframes tabSlide {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

.login-form {
  animation: fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20rpx); }
  to { opacity: 1; transform: translateY(0); }
}

.form-item {
  margin-bottom: 28rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #1f1f1f;
  font-weight: 600;
  margin-bottom: 12rpx;
}

.form-input {
  width: 100%;
  height: 92rpx;
  background: #f5f7fa;
  border-radius: 14rpx;
  padding: 0 28rpx;
  font-size: 28rpx;
  color: #1f1f1f;
  box-sizing: border-box;
  border: 3rpx solid transparent;
  transition: all 0.3s ease;
  font-weight: 500;
}

.form-input:focus {
  border-color: #1677ff;
  background: #fff;
  box-shadow: 0 0 0 6rpx rgba(22,119,255,0.1);
}

.form-input::placeholder {
  color: #bfbfbf;
}

.error-text {
  display: block;
  font-size: 24rpx;
  color: #ff4d4f;
  margin-top: 8rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
}

.error-text::before {
  content: '⚠ ';
  margin-right: 4rpx;
}

.remember-row {
  margin-bottom: 40rpx;
}

.remember-check {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.check-box {
  width: 40rpx;
  height: 40rpx;
  border-radius: 8rpx;
  border: 3rpx solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
  transition: all 0.3s ease;
  background: #fff;
}

.check-box.checked {
  background: #1677ff;
  border-color: #1677ff;
  box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.3);
}

.check-box text {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
}

.remember-text {
  font-size: 26rpx;
  color: #595959;
  font-weight: 500;
}

.btn-login {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #1677ff, #36cfc9);
  color: #fff;
  font-size: 32rpx;
  font-weight: 700;
  border-radius: 48rpx;
  border: none;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.3);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn-login::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s ease;
}

.btn-login:active {
  transform: translateY(2rpx);
  box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.2);
}

.btn-login:active::after {
  left: 100%;
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hint-text {
  display: block;
  font-size: 24rpx;
  color: #8c8c8c;
  text-align: center;
  font-weight: 500;
}
</style>