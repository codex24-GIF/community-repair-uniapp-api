<template>
  <view class="container">
    <view class="header">
      <view class="header-content">
        <text class="header-title">社区便民报修</text>
      </view>
      <view class="user-info" @click="logout">
        <text class="user-name">{{ userName }}</text>
        <text class="logout-btn">退出</text>
      </view>
    </view>

    <view class="tab-container">
      <view class="tab-item" :class="{ active: currentTab === 'submit' }" @click="switchTab('submit')">
        <view class="tab-icon-circle" :class="{ active: currentTab === 'submit' }">
          <text class="tab-icon-text">报</text>
        </view>
        <text class="tab-label">我要报修</text>
      </view>
      <view class="tab-item" :class="{ active: currentTab === 'list' }" @click="switchTab('list')">
        <view class="tab-icon-circle" :class="{ active: currentTab === 'list' }">
          <text class="tab-icon-text">记</text>
        </view>
        <text class="tab-label">我的报修</text>
      </view>
    </view>

    <!-- 报修表单 -->
    <view class="page-content" v-if="currentTab === 'submit'">
      <view class="card">
        <view class="step-indicator">
          <view class="step-line">
            <view class="step-progress" :style="{ width: formStepProgress }"></view>
          </view>
          <view class="step-items">
            <view class="step-dot" :class="{ active: formStep >= 1, current: formStep === 1 }"><text>1</text></view>
            <view class="step-dot" :class="{ active: formStep >= 2, current: formStep === 2 }"><text>2</text></view>
            <view class="step-dot" :class="{ active: formStep >= 3, current: formStep === 3 }"><text>3</text></view>
          </view>
          <view class="step-labels">
            <text :class="{ active: formStep === 1 }">选择类型</text>
            <text :class="{ active: formStep === 2 }">填写信息</text>
            <text :class="{ active: formStep === 3 }">确认提交</text>
          </view>
        </view>

        <!-- 步骤1 -->
        <view class="form-section" v-if="formStep === 1">
          <view class="section-header">
            <text class="section-num">01</text>
            <text class="section-title">选择故障类型</text>
          </view>
          <view class="category-list">
            <view v-for="(item, index) in categories" :key="index" class="category-card" :class="{ active: form.category === item.value }" @click="selectCategory(item.value)">
              <view class="category-icon-box" :style="{ background: item.color + '20', color: item.color }">
                <text class="category-icon-text">{{ item.icon }}</text>
              </view>
              <view class="category-info">
                <text class="category-name">{{ item.label }}</text>
                <text class="category-desc">{{ item.desc }}</text>
              </view>
              <view class="category-check" v-if="form.category === item.value"><text class="check-icon">✓</text></view>
            </view>
          </view>
          <text class="error-tip" v-if="errors.category">{{ errors.category }}</text>
          <view class="form-actions">
            <button class="btn-primary" @click="nextStep" :disabled="!form.category"><text>下一步</text><text class="btn-arrow">→</text></button>
          </view>
        </view>

        <!-- 步骤2 -->
        <view class="form-section" v-if="formStep === 2">
          <view class="section-header">
            <text class="section-num">02</text>
            <text class="section-title">填写报修信息</text>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot">●</text><text>具体位置</text><text class="label-required">*</text></view>
            <input class="input-field" v-model="form.location" placeholder="如：3栋2单元501室" @input="clearError('location')" />
            <text class="error-tip" v-if="errors.location">{{ errors.location }}</text>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot">●</text><text>联系人</text><text class="label-required">*</text></view>
            <input class="input-field" v-model="form.contactName" placeholder="请输入您的姓名" @input="clearError('contactName')" />
            <text class="error-tip" v-if="errors.contactName">{{ errors.contactName }}</text>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot">●</text><text>联系电话</text><text class="label-required">*</text></view>
            <input class="input-field" v-model="form.contactPhone" type="number" maxlength="11" placeholder="请输入11位手机号码" @input="clearError('contactPhone')" />
            <text class="error-tip" v-if="errors.contactPhone">{{ errors.contactPhone }}</text>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot">●</text><text>问题描述</text><text class="label-required">*</text></view>
            <textarea class="textarea-field" v-model="form.description" placeholder="请详细描述故障情况..." maxlength="500" @input="clearError('description')" />
            <view class="textarea-count"><text :class="{ warning: form.description.length > 450 }">{{ form.description.length }}</text><text>/500</text></view>
            <text class="error-tip" v-if="errors.description">{{ errors.description }}</text>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot" style="color: #999;">●</text><text>现场照片</text><text class="label-optional">（选填，最多6张）</text></view>
            <view class="upload-grid">
              <view class="upload-preview" v-for="(img, index) in form.images" :key="index">
                <image :src="img" mode="aspectFill" class="preview-image" @click="previewImage(index)" />
                <view class="preview-delete" @click="deleteImage(index)"><text>×</text></view>
              </view>
              <view class="upload-add" @click="chooseImage" v-if="form.images.length < 6">
                <text class="add-plus">+</text><text class="add-text">添加照片</text>
              </view>
            </view>
          </view>
          <view class="input-group">
            <view class="input-label"><text class="label-dot" style="color: #999;">●</text><text>紧急程度</text></view>
            <view class="urgency-options">
              <view class="urgency-btn" :class="{ active: form.urgency === 'low' }" @click="form.urgency = 'low'">
                <view class="urgency-dot" style="background: #52c41a;"></view><text>一般</text>
              </view>
              <view class="urgency-btn" :class="{ active: form.urgency === 'medium' }" @click="form.urgency = 'medium'">
                <view class="urgency-dot" style="background: #faad14;"></view><text>较急</text>
              </view>
              <view class="urgency-btn" :class="{ active: form.urgency === 'high' }" @click="form.urgency = 'high'">
                <view class="urgency-dot" style="background: #ff4d4f;"></view><text>紧急</text>
              </view>
            </view>
          </view>
          <view class="form-actions">
            <button class="btn-secondary" @click="prevStep"><text>← 上一步</text></button>
            <button class="btn-primary" @click="nextStep"><text>下一步</text><text class="btn-arrow">→</text></button>
          </view>
        </view>

        <!-- 步骤3 -->
        <view class="form-section" v-if="formStep === 3">
          <view class="section-header">
            <text class="section-num">03</text>
            <text class="section-title">确认信息</text>
          </view>
          <view class="confirm-card">
            <view class="confirm-row">
              <text class="confirm-label">故障类型</text>
              <view class="confirm-value">
                <text :style="{ color: getCategoryColor(form.category) }">{{ getCategoryIcon(form.category) }}</text>
                <text>{{ getCategoryName(form.category) }}</text>
              </view>
            </view>
            <view class="confirm-row"><text class="confirm-label">具体位置</text><text class="confirm-value">{{ form.location }}</text></view>
            <view class="confirm-row"><text class="confirm-label">联系人</text><text class="confirm-value">{{ form.contactName }}</text></view>
            <view class="confirm-row"><text class="confirm-label">联系电话</text><text class="confirm-value">{{ form.contactPhone }}</text></view>
            <view class="confirm-row">
              <text class="confirm-label">紧急程度</text>
              <text class="confirm-value" :class="form.urgency">{{ form.urgency === 'high' ? '紧急' : form.urgency === 'medium' ? '较急' : '一般' }}</text>
            </view>
            <view class="confirm-row" style="flex-direction: column; align-items: flex-start;">
              <text class="confirm-label">问题描述</text>
              <text class="confirm-desc">{{ form.description }}</text>
            </view>
            <view class="confirm-row" v-if="form.images.length > 0" style="flex-direction: column; align-items: flex-start;">
              <text class="confirm-label">现场照片</text>
              <view class="confirm-images">
                <image v-for="(img, idx) in form.images" :key="idx" :src="img" mode="aspectFill" class="confirm-img" />
              </view>
            </view>
          </view>
          <view class="form-actions">
            <button class="btn-secondary" @click="prevStep"><text>← 返回</text></button>
            <button class="btn-submit" @click="submitRepair" :disabled="submitting">
              <text v-if="!submitting">确认提交</text><text v-else>提交中...</text>
            </button>
          </view>
        </view>
      </view>
    </view>

    <!-- 报修记录 -->
    <view class="page-content" v-if="currentTab === 'list'">
      <view class="stats-container">
        <view class="stat-card total"><text class="stat-number">{{ stats.total }}</text><text class="stat-name">全部报修</text></view>
        <view class="stat-card pending"><text class="stat-number">{{ stats.pending }}</text><text class="stat-name">待处理</text></view>
        <view class="stat-card processing"><text class="stat-number">{{ stats.processing }}</text><text class="stat-name">维修中</text></view>
        <view class="stat-card completed"><text class="stat-number">{{ stats.completed }}</text><text class="stat-name">已完成</text></view>
      </view>

      <view class="filter-container">
        <view class="filter-tag" :class="{ active: filterStatus === 'all' }" @click="filterStatus = 'all'"><text>全部</text></view>
        <view class="filter-tag" :class="{ active: filterStatus === 'pending' }" @click="filterStatus = 'pending'"><text>待处理</text></view>
        <view class="filter-tag" :class="{ active: filterStatus === 'processing' }" @click="filterStatus = 'processing'"><text>维修中</text></view>
        <view class="filter-tag" :class="{ active: filterStatus === 'completed' }" @click="filterStatus = 'completed'"><text>已完成</text></view>
      </view>

      <view class="records-container" v-if="filteredRecords.length > 0">
        <view class="record-item" v-for="(item, index) in filteredRecords" :key="item.id">
          <view class="record-main" @click="toggleExpand(item)">
            <view class="record-left">
              <view class="record-icon" :style="{ background: getCategoryColor(item.category) + '15', color: getCategoryColor(item.category) }">
                <text>{{ getCategoryIcon(item.category) }}</text>
              </view>
              <view class="record-info">
                <view class="record-title">
                  <text class="record-type">{{ getCategoryName(item.category) }}</text>
                  <view class="record-status" :class="item.status"><text>{{ getStatusText(item.status) }}</text></view>
                </view>
                <text class="record-location">{{ item.location }}</text>
                <text class="record-time">{{ item.createTime }}</text>
              </view>
            </view>
            <view class="record-arrow" :class="{ expanded: item.expanded }"><text>▼</text></view>
          </view>

          <view class="record-detail" v-if="item.expanded">
            <view class="detail-content">
              <text class="detail-desc">{{ item.description }}</text>
              <view class="detail-images" v-if="item.images && item.images.length > 0">
                <image v-for="(img, idx) in item.images" :key="idx" :src="img" mode="aspectFill" class="detail-img" @click="previewDetailImage(item, idx)" />
              </view>
              <view class="progress-timeline">
                <view class="timeline-row">
                  <view class="timeline-dot done"></view>
                  <view class="timeline-info"><text class="timeline-title">报修提交</text><text class="timeline-time">{{ item.createTime }}</text></view>
                </view>
                <view class="timeline-line" :class="{ done: item.status !== 'pending' }"></view>
                <view class="timeline-row">
                  <view class="timeline-dot" :class="{ done: item.status !== 'pending' }"></view>
                  <view class="timeline-info">
                    <text class="timeline-title">维修派单</text>
                    <text class="timeline-time" v-if="item.assignTime">{{ item.assignTime }}</text>
                    <text class="timeline-time waiting" v-else>等待派单中...</text>
                  </view>
                </view>
                <view class="timeline-line" :class="{ done: item.status === 'completed' }"></view>
                <view class="timeline-row">
                  <view class="timeline-dot" :class="{ done: item.status === 'completed' }"></view>
                  <view class="timeline-info">
                    <text class="timeline-title">维修完成</text>
                    <text class="timeline-time" v-if="item.completeTime">{{ item.completeTime }}</text>
                    <text class="timeline-time waiting" v-else>等待完成...</text>
                  </view>
                </view>
              </view>
              <view class="feedback-area" v-if="item.status === 'completed'">
                <view v-if="item.rating > 0">
                  <view class="feedback-stars">
                    <text v-for="n in 5" :key="n" class="star" :class="{ filled: n <= item.rating }">★</text>
                  </view>
                  <text class="feedback-text" v-if="item.feedback">{{ item.feedback }}</text>
                </view>
                <button class="btn-feedback" v-else @click="openFeedback(item)"><text>评价服务</text></button>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="empty-state" v-else>
        <view class="empty-icon"><text>📋</text></view>
        <text class="empty-title">暂无记录</text>
        <text class="empty-desc">您还没有{{ filterStatus !== 'all' ? getStatusText(filterStatus) : '' }}报修记录</text>
        <button class="btn-empty" @click="switchTab('submit')"><text>去报修</text></button>
      </view>
    </view>

    <!-- 评价弹窗 -->
    <view class="modal-mask" v-if="showFeedback" @click="closeFeedback">
      <view class="modal-box" @click.stop>
        <view class="modal-header">
          <text class="modal-title">服务评价</text>
          <text class="modal-close" @click="closeFeedback">×</text>
        </view>
        <view class="modal-body">
          <view class="rating-stars">
            <text v-for="n in 5" :key="n" class="rating-star" :class="{ filled: n <= feedbackData.rating }" @click="feedbackData.rating = n">★</text>
          </view>
          <textarea class="feedback-textarea" v-model="feedbackData.text" placeholder="请对本次维修服务进行评价..." maxlength="200" />
          <text class="feedback-count">{{ feedbackData.text.length }}/200</text>
        </view>
        <view class="modal-footer">
          <button class="btn-modal-submit" @click="submitFeedback">提交评价</button>
        </view>
      </view>
    </view>

    <!-- 提交成功 -->
    <view class="success-toast" v-if="showSuccess">
      <view class="success-box">
        <view class="success-icon"><text>✓</text></view>
        <text class="success-title">提交成功</text>
        <text class="success-desc">您的报修单已提交，我们会尽快处理</text>
      </view>
    </view>
  </view>
</template>

<script>
import { auth } from '@/utils/auth.js'
import request from '@/utils/request.js'

export default {
  data() {
    return {
      currentTab: 'submit',
      formStep: 1,
      submitting: false,
      showFeedback: false,
      showSuccess: false,
      feedbackTarget: null,
      filterStatus: 'all',
      userName: '',
      userId: '',
      categories: [
        { label: '水电维修', value: 'water', icon: '水', color: '#1890ff', desc: '水龙头、水管、电路等' },
        { label: '门窗维修', value: 'door', icon: '门', color: '#52c41a', desc: '门锁、窗户、玻璃等' },
        { label: '公共设施', value: 'public', icon: '公', color: '#722ed1', desc: '电梯、路灯、健身器材等' },
        { label: '家电维修', value: 'appliance', icon: '电', color: '#fa8c16', desc: '空调、冰箱、洗衣机等' },
        { label: '管道疏通', value: 'pipe', icon: '管', color: '#13c2c2', desc: '下水道、马桶、地漏等' },
        { label: '其他故障', value: 'other', icon: '其', color: '#8c8c8c', desc: '其他未列出的故障类型' }
      ],
      form: { category: '', location: '', contactName: '', contactPhone: '', description: '', images: [], urgency: 'low' },
      errors: { category: '', location: '', contactName: '', contactPhone: '', description: '' },
      feedbackData: { rating: 5, text: '' },
      records: []
    }
  },

  computed: {
    formStepProgress() {
      return { 1: '33%', 2: '66%', 3: '100%' }[this.formStep] || '0%'
    },
    stats() {
      const myRecords = this.records.filter(r => r.user === this.userId)
      return {
        total: myRecords.length,
        pending: myRecords.filter(r => r.status === 'pending').length,
        processing: myRecords.filter(r => r.status === 'processing').length,
        completed: myRecords.filter(r => r.status === 'completed').length
      }
    },
    filteredRecords() {
      let list = this.records.filter(r => r.user === this.userId)
      if (this.filterStatus === 'all') return list
      return list.filter(r => r.status === this.filterStatus)
    }
  },

  onLoad() {
    if (!auth.isLoggedIn() || !auth.isUser()) {
      uni.redirectTo({ url: '/pages/login/login' })
      return
    }
    const user = auth.getUser()
    this.userName = user.name || user.account
    this.userId = user.id
    this.loadAllRecords()
  },

  onShow() {
    if (auth.isLoggedIn() && auth.isUser()) {
      this.loadAllRecords()
    }
  },

  methods: {
    async loadAllRecords() {
      try {
        const res = await request.get('/api/repairs/')
        let data = res.data
        if (data && data.results) {
          this.records = data.results
        } else if (res.code === 200 && res.data && res.data.results) {
          this.records = res.data.results
        } else if (Array.isArray(data)) {
          this.records = data
        } else {
          this.records = []
        }
      } catch (e) {
        console.log('加载数据失败', e)
        this.records = []
      }
    },

    logout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            auth.logout()
            uni.redirectTo({ url: '/pages/login/login' })
          }
        }
      })
    },

    switchTab(tab) {
      this.currentTab = tab
      if (tab === 'list') this.loadAllRecords()
    },

    selectCategory(value) {
      this.form.category = value
      this.errors.category = ''
    },

    nextStep() {
      if (this.formStep === 1) {
        if (!this.form.category) { this.errors.category = '请选择故障类型'; return }
        this.formStep = 2
      } else if (this.formStep === 2) {
        if (!this.validateStep2()) return
        this.formStep = 3
      }
    },

    prevStep() { this.formStep-- },

    validateStep2() {
      let valid = true
      this.errors = { category: '', location: '', contactName: '', contactPhone: '', description: '' }
      if (!this.form.location.trim()) { this.errors.location = '请填写具体位置'; valid = false }
      if (!this.form.contactName.trim()) { this.errors.contactName = '请填写联系人姓名'; valid = false }
      if (!this.form.contactPhone.trim()) { this.errors.contactPhone = '请填写联系电话'; valid = false }
      else if (!/^1[3-9]\d{9}$/.test(this.form.contactPhone)) { this.errors.contactPhone = '请输入正确的11位手机号码'; valid = false }
      if (!this.form.description.trim()) { this.errors.description = '请描述问题详情'; valid = false }
      else if (this.form.description.length < 10) { this.errors.description = '描述至少10个字'; valid = false }
      return valid
    },

    clearError(field) { this.errors[field] = '' },

    chooseImage() {
      uni.chooseImage({
        count: 6 - this.form.images.length,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => { this.form.images = [...this.form.images, ...res.tempFilePaths] }
      })
    },

    previewImage(index) {
      uni.previewImage({ current: this.form.images[index], urls: this.form.images })
    },

    deleteImage(index) { this.form.images.splice(index, 1) },

    // 修复：使用 Base64 编码上传图片（最可靠）
    async submitRepair() {
      this.submitting = true
      try {
        // 如果有图片，先转为 Base64
        let imageBase64List = []
        if (this.form.images.length > 0) {
          console.log('转换图片为 Base64...')
          for (let img of this.form.images) {
            try {
              const base64 = await this.imageToBase64(img)
              if (base64) {
                imageBase64List.push(base64)
              }
            } catch (e) {
              console.error('图片转 Base64 失败:', e)
            }
          }
          console.log('Base64 图片数量:', imageBase64List.length)
        }

        // 提交工单（包含 Base64 图片）
        const res = await request.post('/api/repairs/', {
          category: this.form.category,
          location: this.form.location,
          contact_name: this.form.contactName,
          contact_phone: this.form.contactPhone,
          description: this.form.description,
          urgency: this.form.urgency,
          image_base64_list: imageBase64List
        })

        console.log('工单提交成功:', res)

        this.showSuccess = true
        setTimeout(() => { this.showSuccess = false }, 2000)
        this.resetForm()
        this.currentTab = 'list'
        this.loadAllRecords()
      } catch (e) {
        console.error('提交失败', e)
        uni.showToast({ title: '提交失败', icon: 'none' })
      } finally {
        this.submitting = false
      }
    },

    // 图片转 Base64
    imageToBase64(filePath) {
      return new Promise((resolve, reject) => {
        // 使用 uni.getFileSystemManager 读取文件（H5/小程序兼容）
        // 在 H5 中，filePath 是 blob URL，需要转为 base64
        if (filePath.startsWith('blob:') || filePath.startsWith('data:')) {
          // 已经是 blob URL，使用 fetch 获取并转 base64
          fetch(filePath)
            .then(res => res.blob())
            .then(blob => {
              const reader = new FileReader()
              reader.onloadend = () => {
                resolve(reader.result)
              }
              reader.onerror = reject
              reader.readAsDataURL(blob)
            })
            .catch(reject)
        } else {
          // 本地文件路径，使用 uni.getFileSystemManager
          uni.getFileSystemManager().readFile({
            filePath: filePath,
            encoding: 'base64',
            success: (res) => {
              // 需要添加 data:image/jpeg;base64, 前缀
              resolve('data:image/jpeg;base64,' + res.data)
            },
            fail: reject
          })
        }
      })
    },

    resetForm() {
      this.form = { category: '', location: '', contactName: '', contactPhone: '', description: '', images: [], urgency: 'low' }
      this.formStep = 1
    },

    toggleExpand(item) { item.expanded = !item.expanded },

    previewDetailImage(item, index) {
      uni.previewImage({ current: item.images[index], urls: item.images })
    },

    openFeedback(item) {
      this.feedbackTarget = item
      this.showFeedback = true
      this.feedbackData = { rating: 5, text: '' }
    },

    closeFeedback() {
      this.showFeedback = false
      this.feedbackTarget = null
    },

    async submitFeedback() {
      if (!this.feedbackTarget) return
      try {
        await request.post(`/api/repairs/${this.feedbackTarget.id}/feedback/`, {
          rating: this.feedbackData.rating,
          feedback: this.feedbackData.text
        })
        uni.showToast({ title: '评价成功', icon: 'success' })
        this.closeFeedback()
        this.loadAllRecords()
      } catch (e) {
        console.error('评价失败', e)
      }
    },

    getCategoryIcon(value) {
      const item = this.categories.find(c => c.value === value)
      return item ? item.icon : '其'
    },

    getCategoryName(value) {
      const item = this.categories.find(c => c.value === value)
      return item ? item.label : '其他'
    },

    getCategoryColor(value) {
      const item = this.categories.find(c => c.value === value)
      return item ? item.color : '#8c8c8c'
    },

    getStatusText(status) {
      const map = { pending: '待处理', processing: '维修中', completed: '已完成' }
      return map[status] || status
    }
  }
}
</script>

<style>
.container { min-height: 100vh; padding-bottom: 40rpx; background: #f5f7fa; }
.header { background: linear-gradient(135deg, #1677ff 0%, #36cfc9 60%, #52c41a 100%); padding: 80rpx 40rpx 100rpx; position: relative; overflow: hidden; }
.header::before { content: ''; position: absolute; top: -100rpx; right: -100rpx; width: 400rpx; height: 400rpx; background: rgba(255,255,255,0.08); border-radius: 50%; }
.header::after { content: ''; position: absolute; bottom: -60rpx; left: -60rpx; width: 300rpx; height: 300rpx; background: rgba(255,255,255,0.05); border-radius: 50%; }
.header-content { text-align: center; }
.header-title { display: block; font-size: 52rpx; font-weight: 800; color: #fff; margin-bottom: 16rpx; letter-spacing: 4rpx; text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1); }
.header-subtitle { display: block; font-size: 26rpx; color: rgba(255,255,255,0.85); }
.user-info { position: absolute; top: 20rpx; right: 20rpx; display: flex; flex-direction: column; align-items: center; cursor: pointer; }
.user-name { font-size: 24rpx; color: #fff; font-weight: 600; margin-bottom: 8rpx; text-shadow: 0 2rpx 4rpx rgba(0,0,0,0.15); max-width: 120rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.logout-btn { padding: 8rpx 24rpx; background: rgba(255,255,255,0.2); border-radius: 24rpx; font-size: 22rpx; color: #fff; font-weight: 500; transition: all 0.3s ease; border: 2rpx solid rgba(255,255,255,0.3); }
.logout-btn:active { background: rgba(255,255,255,0.35); transform: scale(0.95); box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.15); }
.tab-container { display: flex; background: #fff; margin: -50rpx 30rpx 30rpx; border-radius: 28rpx; box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.1); padding: 16rpx; position: relative; z-index: 10; border: 2rpx solid #f0f0f0; }
.tab-item { flex: 1; display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); padding: 20rpx 0; border-radius: 20rpx; }
.tab-item:active { transform: scale(0.96); }
.tab-icon-circle { width: 72rpx; height: 72rpx; border-radius: 50%; background: #f5f7fa; display: flex; align-items: center; justify-content: center; margin-bottom: 12rpx; transition: all 0.3s ease; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); }
.tab-icon-circle.active { background: linear-gradient(135deg, #1677ff, #36cfc9); box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.3); transform: translateY(-4rpx); }
.tab-icon-text { font-size: 28rpx; color: #8c8c8c; font-weight: 700; transition: all 0.3s ease; }
.tab-icon-circle.active .tab-icon-text { color: #fff; }
.tab-label { font-size: 26rpx; color: #8c8c8c; transition: all 0.3s ease; font-weight: 500; }
.tab-item.active .tab-label { color: #1677ff; font-weight: 700; }
.page-content { padding: 0 30rpx; }
.card { background: #fff; border-radius: 24rpx; padding: 40rpx 32rpx; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.06); border: 2rpx solid #f0f0f0; }
.step-indicator { margin-bottom: 50rpx; position: relative; padding: 0 20rpx; }
.step-line { height: 6rpx; background: #f0f0f0; border-radius: 3rpx; margin: 0 60rpx; position: relative; top: 32rpx; }
.step-progress { height: 100%; background: linear-gradient(90deg, #1677ff, #36cfc9); border-radius: 3rpx; transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
.step-items { display: flex; justify-content: space-between; padding: 0 40rpx; position: relative; z-index: 2; }
.step-dot { width: 64rpx; height: 64rpx; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.08); border: 4rpx solid #f0f0f0; }
.step-dot text { font-size: 26rpx; color: #bfbfbf; font-weight: 700; transition: all 0.3s ease; }
.step-dot.active { background: linear-gradient(135deg, #1677ff, #36cfc9); border-color: transparent; box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.3); }
.step-dot.active text { color: #fff; }
.step-dot.current { transform: scale(1.15); box-shadow: 0 6rpx 20rpx rgba(22,119,255,0.4); }
.step-labels { display: flex; justify-content: space-between; padding: 0 24rpx; margin-top: 20rpx; }
.step-labels text { font-size: 24rpx; color: #bfbfbf; transition: all 0.3s ease; font-weight: 500; }
.step-labels text.active { color: #1677ff; font-weight: 700; }
.form-section { animation: fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes fadeIn { from { opacity: 0; transform: translateY(30rpx); } to { opacity: 1; transform: translateY(0); } }
.section-header { display: flex; align-items: center; margin-bottom: 32rpx; padding-bottom: 20rpx; border-bottom: 2rpx solid #f0f0f0; }
.section-num { font-size: 40rpx; font-weight: 800; color: #1677ff; margin-right: 16rpx; font-family: 'Arial', sans-serif; background: #e6f4ff; width: 64rpx; height: 64rpx; display: flex; align-items: center; justify-content: center; border-radius: 12rpx; }
.section-title { font-size: 34rpx; font-weight: 700; color: #1f1f1f; }
.category-list { display: flex; flex-direction: column; gap: 20rpx; }
.category-card { display: flex; align-items: center; padding: 28rpx; background: #f5f7fa; border-radius: 20rpx; border: 3rpx solid transparent; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; position: relative; overflow: hidden; }
.category-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 6rpx; background: transparent; transition: all 0.3s ease; }
.category-card:active { transform: scale(0.98); }
.category-card.active { background: #e6f4ff; border-color: #1677ff; box-shadow: 0 4rpx 20rpx rgba(22,119,255,0.12); }
.category-card.active::before { background: #1677ff; }
.category-icon-box { width: 80rpx; height: 80rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; margin-right: 24rpx; flex-shrink: 0; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); transition: all 0.3s ease; }
.category-card.active .category-icon-box { transform: scale(1.1); }
.category-icon-text { font-size: 32rpx; font-weight: 800; }
.category-info { flex: 1; }
.category-name { display: block; font-size: 30rpx; font-weight: 700; color: #1f1f1f; margin-bottom: 8rpx; }
.category-desc { display: block; font-size: 24rpx; color: #8c8c8c; }
.category-check { width: 48rpx; height: 48rpx; border-radius: 50%; background: linear-gradient(135deg, #1677ff, #36cfc9); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.3); animation: scaleIn 0.3s ease; }
@keyframes scaleIn { from { transform: scale(0); } to { transform: scale(1); } }
.check-icon { color: #fff; font-size: 28rpx; font-weight: 700; }
.error-tip { display: block; font-size: 24rpx; color: #ff4d4f; margin-top: 12rpx; margin-left: 8rpx; font-weight: 500; display: flex; align-items: center; }
.error-tip::before { content: '⚠ '; margin-right: 4rpx; }
.form-actions { display: flex; gap: 20rpx; margin-top: 50rpx; }
.btn-primary { flex: 1; height: 96rpx; background: linear-gradient(135deg, #1677ff, #36cfc9); color: #fff; font-size: 30rpx; font-weight: 700; border-radius: 48rpx; border: none; display: flex; align-items: center; justify-content: center; box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.3); transition: all 0.3s ease; position: relative; overflow: hidden; }
.btn-primary::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent); transition: left 0.5s ease; }
.btn-primary:active { transform: translateY(2rpx); box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.2); }
.btn-primary:active::after { left: 100%; }
.btn-primary:disabled { opacity: 0.5; }
.btn-arrow { margin-left: 12rpx; font-size: 32rpx; }
.btn-secondary { width: 220rpx; height: 96rpx; background: #f5f7fa; color: #595959; font-size: 28rpx; border-radius: 48rpx; border: 3rpx solid #f0f0f0; font-weight: 600; transition: all 0.3s ease; }
.btn-secondary:active { background: #f0f0f0; transform: translateY(2rpx); }
.btn-submit { flex: 1; height: 96rpx; background: linear-gradient(135deg, #52c41a, #36cfc9); color: #fff; font-size: 30rpx; font-weight: 700; border-radius: 48rpx; border: none; box-shadow: 0 4rpx 16rpx rgba(82,196,26,0.3); transition: all 0.3s ease; }
.btn-submit:active { transform: translateY(2rpx); box-shadow: 0 2rpx 8rpx rgba(82,196,26,0.2); }
.btn-submit:disabled { opacity: 0.5; }
.input-group { margin-bottom: 36rpx; }
.input-label { display: flex; align-items: center; margin-bottom: 16rpx; }
.label-dot { font-size: 20rpx; color: #1677ff; margin-right: 12rpx; }
.input-label text:nth-child(2) { font-size: 28rpx; color: #1f1f1f; font-weight: 600; }
.label-required { color: #ff4d4f; margin-left: 8rpx; font-size: 24rpx; font-weight: 700; }
.label-optional { color: #8c8c8c; margin-left: 8rpx; font-size: 24rpx; }
.input-field { width: 100%; height: 92rpx; background: #f5f7fa; border-radius: 14rpx; padding: 0 28rpx; font-size: 28rpx; color: #1f1f1f; box-sizing: border-box; border: 3rpx solid transparent; transition: all 0.3s ease; font-weight: 500; }
.input-field:focus { border-color: #1677ff; background: #fff; box-shadow: 0 0 0 6rpx rgba(22,119,255,0.1); }
.textarea-field { width: 100%; height: 220rpx; background: #f5f7fa; border-radius: 14rpx; padding: 28rpx; font-size: 28rpx; color: #1f1f1f; box-sizing: border-box; border: 3rpx solid transparent; line-height: 1.6; transition: all 0.3s ease; font-weight: 500; }
.textarea-field:focus { border-color: #1677ff; background: #fff; box-shadow: 0 0 0 6rpx rgba(22,119,255,0.1); }
.textarea-count { text-align: right; font-size: 24rpx; color: #bfbfbf; margin-top: 12rpx; font-weight: 500; }
.textarea-count text.warning { color: #faad14; font-weight: 700; }
.upload-grid { display: flex; flex-wrap: wrap; gap: 20rpx; }
.upload-preview { position: relative; width: 180rpx; height: 180rpx; border-radius: 14rpx; overflow: hidden; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); transition: all 0.3s ease; }
.upload-preview:active { transform: scale(0.95); }
.preview-image { width: 100%; height: 100%; object-fit: cover; }
.preview-delete { position: absolute; top: 8rpx; right: 8rpx; width: 40rpx; height: 40rpx; background: #ff4d4f; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2rpx 8rpx rgba(255,77,79,0.4); transition: all 0.2s ease; }
.preview-delete:active { transform: scale(0.9); }
.preview-delete text { color: #fff; font-size: 28rpx; line-height: 1; font-weight: 700; }
.upload-add { width: 180rpx; height: 180rpx; border: 3rpx dashed #d9d9d9; border-radius: 14rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f5f7fa; cursor: pointer; transition: all 0.3s ease; }
.upload-add:hover, .upload-add:active { border-color: #1677ff; background: #e6f4ff; transform: scale(0.98); }
.add-plus { font-size: 56rpx; color: #1677ff; line-height: 1; margin-bottom: 8rpx; font-weight: 300; }
.add-text { font-size: 24rpx; color: #8c8c8c; font-weight: 500; }
.urgency-options { display: flex; gap: 20rpx; }
.urgency-btn { flex: 1; display: flex; align-items: center; justify-content: center; padding: 28rpx 0; background: #f5f7fa; border-radius: 14rpx; border: 3rpx solid transparent; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; }
.urgency-btn:active { transform: scale(0.96); }
.urgency-btn.active { background: #fff; border-color: #d9d9d9; font-weight: 700; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); }
.urgency-dot { width: 20rpx; height: 20rpx; border-radius: 50%; margin-right: 12rpx; box-shadow: 0 0 0 4rpx rgba(0,0,0,0.05); }
.urgency-btn text { font-size: 28rpx; color: #595959; font-weight: 500; }
.urgency-btn.active text { color: #1f1f1f; font-weight: 700; }
.confirm-card { background: #f5f7fa; border-radius: 20rpx; padding: 32rpx; margin-top: 24rpx; border: 2rpx solid #f0f0f0; }
.confirm-row { display: flex; justify-content: space-between; align-items: center; padding: 20rpx 0; border-bottom: 2rpx solid #f0f0f0; }
.confirm-row:last-child { border-bottom: none; }
.confirm-label { font-size: 28rpx; color: #8c8c8c; font-weight: 500; }
.confirm-value { font-size: 28rpx; color: #1f1f1f; font-weight: 600; text-align: right; }
.confirm-value.high { color: #ff4d4f; }
.confirm-value.medium { color: #faad14; }
.confirm-value.low { color: #52c41a; }
.confirm-desc { font-size: 28rpx; color: #595959; line-height: 1.6; margin-top: 16rpx; background: #fff; padding: 24rpx; border-radius: 14rpx; width: 100%; box-sizing: border-box; border: 2rpx solid #f0f0f0; }
.confirm-images { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 16rpx; }
.confirm-img { width: 160rpx; height: 160rpx; border-radius: 14rpx; object-fit: cover; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); }
.stats-container { display: flex; gap: 16rpx; margin-bottom: 32rpx; }
.stat-card { flex: 1; background: #fff; border-radius: 20rpx; padding: 32rpx 0; text-align: center; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06); border: 2rpx solid #f0f0f0; transition: all 0.3s ease; position: relative; overflow: hidden; }
.stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 6rpx; background: transparent; transition: all 0.3s ease; }
.stat-card.total::before { background: #1677ff; }
.stat-card.pending::before { background: #faad14; }
.stat-card.processing::before { background: #1677ff; }
.stat-card.completed::before { background: #52c41a; }
.stat-card:active { transform: translateY(-4rpx); box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.1); }
.stat-number { display: block; font-size: 48rpx; font-weight: 800; margin-bottom: 8rpx; transition: all 0.3s ease; }
.stat-card.total .stat-number { color: #1677ff; }
.stat-card.pending .stat-number { color: #faad14; }
.stat-card.processing .stat-number { color: #1677ff; }
.stat-card.completed .stat-number { color: #52c41a; }
.stat-name { display: block; font-size: 24rpx; color: #8c8c8c; font-weight: 500; }
.filter-container { display: flex; gap: 16rpx; margin-bottom: 32rpx; flex-wrap: wrap; }
.filter-tag { padding: 18rpx 36rpx; background: #fff; border-radius: 48rpx; font-size: 28rpx; color: #595959; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; border: 2rpx solid #f0f0f0; font-weight: 500; }
.filter-tag:active { transform: scale(0.95); }
.filter-tag.active { background: linear-gradient(135deg, #1677ff, #36cfc9); color: #fff; font-weight: 700; box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.2); border-color: transparent; }
.records-container { display: flex; flex-direction: column; gap: 24rpx; }
.record-item { background: #fff; border-radius: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06); overflow: hidden; border: 2rpx solid #f0f0f0; transition: all 0.3s ease; }
.record-item:active { box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.1); transform: translateY(-2rpx); }
.record-main { display: flex; align-items: center; padding: 32rpx; cursor: pointer; }
.record-left { flex: 1; display: flex; align-items: flex-start; }
.record-icon { width: 80rpx; height: 80rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; margin-right: 24rpx; flex-shrink: 0; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); font-size: 36rpx; font-weight: 800; }
.record-info { flex: 1; }
.record-title { display: flex; align-items: center; margin-bottom: 12rpx; }
.record-type { font-size: 30rpx; font-weight: 700; color: #1f1f1f; margin-right: 16rpx; }
.record-status { padding: 8rpx 20rpx; border-radius: 10rpx; font-size: 22rpx; font-weight: 600; }
.record-status.pending { background: #fff7e6; color: #faad14; }
.record-status.processing { background: #e6f7ff; color: #1677ff; }
.record-status.completed { background: #f6ffed; color: #52c41a; }
.record-location { display: block; font-size: 26rpx; color: #595959; margin-bottom: 8rpx; font-weight: 500; }
.record-time { display: block; font-size: 24rpx; color: #bfbfbf; font-weight: 500; }
.record-arrow { font-size: 24rpx; color: #bfbfbf; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); margin-left: 20rpx; padding: 16rpx; }
.record-arrow.expanded { transform: rotate(180deg); color: #1677ff; }
.record-detail { border-top: 2rpx solid #f0f0f0; animation: slideDown 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes slideDown { from { opacity: 0; max-height: 0; } to { opacity: 1; max-height: 2000rpx; } }
.detail-content { padding: 32rpx; }
.detail-desc { display: block; font-size: 28rpx; color: #595959; line-height: 1.7; margin-bottom: 32rpx; background: #f5f7fa; padding: 28rpx; border-radius: 14rpx; border-left: 6rpx solid #1677ff; font-weight: 500; }
.detail-images { display: flex; flex-wrap: wrap; gap: 20rpx; margin-bottom: 32rpx; }
.detail-img { width: 200rpx; height: 200rpx; border-radius: 14rpx; object-fit: cover; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); transition: all 0.3s ease; }
.detail-img:active { transform: scale(0.95); box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.1); }
.progress-timeline { padding: 24rpx 0; background: #f5f7fa; border-radius: 14rpx; padding: 32rpx; }
.timeline-row { display: flex; align-items: flex-start; }
.timeline-dot { width: 28rpx; height: 28rpx; border-radius: 50%; background: #f0f0f0; border: 6rpx solid #fff; box-shadow: 0 0 0 3rpx #f0f0f0; margin-right: 24rpx; margin-top: 6rpx; flex-shrink: 0; transition: all 0.3s ease; }
.timeline-dot.done { background: #1677ff; box-shadow: 0 0 0 3rpx rgba(22,119,255,0.2); }
.timeline-line { width: 3rpx; height: 50rpx; background: #f0f0f0; margin-left: 13rpx; transition: all 0.3s ease; }
.timeline-line.done { background: #1677ff; }
.timeline-info { flex: 1; padding-bottom: 28rpx; }
.timeline-title { display: block; font-size: 28rpx; color: #1f1f1f; margin-bottom: 8rpx; font-weight: 600; }
.timeline-time { display: block; font-size: 24rpx; color: #8c8c8c; font-weight: 500; }
.timeline-time.waiting { color: #faad14; font-weight: 600; }
.feedback-area { margin-top: 32rpx; padding-top: 32rpx; border-top: 2rpx solid #f0f0f0; }
.feedback-stars { display: flex; gap: 16rpx; margin-bottom: 20rpx; }
.star { font-size: 40rpx; color: #e8e8e8; transition: all 0.2s ease; }
.star.filled { color: #fadb14; text-shadow: 0 2rpx 4rpx rgba(250,219,20,0.3); }
.feedback-text { font-size: 28rpx; color: #595959; line-height: 1.6; background: #f5f7fa; padding: 24rpx; border-radius: 14rpx; border-left: 6rpx solid #fadb14; font-weight: 500; }
.btn-feedback { width: 100%; height: 88rpx; background: linear-gradient(135deg, #fadb14, #faad14); color: #1f1f1f; font-size: 28rpx; border-radius: 44rpx; border: none; font-weight: 700; box-shadow: 0 4rpx 16rpx rgba(250,173,20,0.25); transition: all 0.3s ease; }
.btn-feedback:active { transform: translateY(2rpx); box-shadow: 0 2rpx 8rpx rgba(250,173,20,0.15); }
.empty-state { text-align: center; padding: 120rpx 40rpx; }
.empty-icon { width: 160rpx; height: 160rpx; background: linear-gradient(135deg, #e6f4ff, #f5f7fa); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 40rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); border: 4rpx solid #e6f4ff; animation: float 3s ease-in-out infinite; }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10rpx); } }
.empty-icon text { font-size: 80rpx; }
.empty-title { display: block; font-size: 36rpx; color: #1f1f1f; font-weight: 700; margin-bottom: 16rpx; }
.empty-desc { display: block; font-size: 28rpx; color: #8c8c8c; margin-bottom: 48rpx; font-weight: 500; }
.btn-empty { width: 280rpx; height: 88rpx; background: linear-gradient(135deg, #1677ff, #36cfc9); color: #fff; font-size: 28rpx; border-radius: 44rpx; border: none; font-weight: 700; box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.25); transition: all 0.3s ease; }
.btn-empty:active { transform: translateY(2rpx); box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.15); }
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 40rpx; backdrop-filter: blur(8rpx); }
.modal-box { background: #fff; border-radius: 28rpx; width: 100%; max-width: 600rpx; overflow: hidden; box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.2); animation: modalIn 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes modalIn { from { opacity: 0; transform: scale(0.9) translateY(20rpx); } to { opacity: 1; transform: scale(1) translateY(0); } }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 32rpx; border-bottom: 2rpx solid #f0f0f0; }
.modal-title { font-size: 34rpx; font-weight: 700; color: #1f1f1f; }
.modal-close { font-size: 44rpx; color: #bfbfbf; line-height: 1; padding: 8rpx; transition: all 0.2s ease; }
.modal-close:active { color: #ff4d4f; transform: scale(0.9); }
.modal-body { padding: 48rpx 32rpx; }
.rating-stars { display: flex; justify-content: center; gap: 24rpx; margin-bottom: 48rpx; }
.rating-star { font-size: 64rpx; color: #e8e8e8; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; }
.rating-star:active { transform: scale(1.2); }
.rating-star.filled { color: #fadb14; text-shadow: 0 2rpx 8rpx rgba(250,219,20,0.3); }
.feedback-textarea { width: 100%; height: 200rpx; background: #f5f7fa; border-radius: 14rpx; padding: 28rpx; font-size: 28rpx; box-sizing: border-box; border: 3rpx solid transparent; transition: all 0.3s ease; font-weight: 500; }
.feedback-textarea:focus { border-color: #1677ff; box-shadow: 0 0 0 6rpx rgba(22,119,255,0.1); }
.feedback-count { display: block; text-align: right; font-size: 24rpx; color: #bfbfbf; margin-top: 12rpx; font-weight: 500; }
.modal-footer { padding: 24rpx 32rpx 40rpx; }
.btn-modal-submit { width: 100%; height: 92rpx; background: linear-gradient(135deg, #1677ff, #36cfc9); color: #fff; font-size: 30rpx; font-weight: 700; border-radius: 48rpx; border: none; box-shadow: 0 4rpx 16rpx rgba(22,119,255,0.25); transition: all 0.3s ease; }
.btn-modal-submit:active { transform: translateY(2rpx); box-shadow: 0 2rpx 8rpx rgba(22,119,255,0.15); }
.success-toast { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8rpx); }
.success-box { background: #fff; border-radius: 28rpx; padding: 72rpx 96rpx; text-align: center; animation: successIn 0.4s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.2); border: 2rpx solid #f0f0f0; }
@keyframes successIn { from { transform: scale(0.8) translateY(20rpx); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
.success-icon { width: 120rpx; height: 120rpx; background: linear-gradient(135deg, #52c41a, #36cfc9); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 36rpx; box-shadow: 0 4rpx 20rpx rgba(82,196,26,0.3); animation: iconPop 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes iconPop { 0% { transform: scale(0); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
.success-icon text { color: #fff; font-size: 56rpx; font-weight: 700; }
.success-title { display: block; font-size: 40rpx; font-weight: 800; color: #1f1f1f; margin-bottom: 16rpx; }
.success-desc { display: block; font-size: 28rpx; color: #8c8c8c; font-weight: 500; }
</style>