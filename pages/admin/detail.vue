<template>
  <view class="detail-container">
    <view class="detail-header">
      <view class="header-top">
        <view class="order-id">
          <text class="id-label">工单编号</text>
          <text class="id-value">{{ record.id }}</text>
        </view>
        <view class="order-status" :class="record.status"><text>{{ getStatusText(record.status) }}</text></view>
      </view>
      <view class="header-time"><text>提交时间 {{ record.createTime }}</text></view>
    </view>

    <view class="detail-card">
      <view class="card-title"><text>基本信息</text></view>
      <view class="info-list">
        <view class="info-item">
          <text class="item-label">故障类型</text>
          <view class="item-value">
            <view class="type-tag" :style="{ background: getCategoryColor(record.category) + '15', color: getCategoryColor(record.category) }">
              <text>{{ getCategoryIcon(record.category) }}</text>
              <text>{{ getCategoryName(record.category) }}</text>
            </view>
          </view>
        </view>
        <view class="info-item">
          <text class="item-label">紧急程度</text>
          <view class="item-value">
            <view class="urgency-tag" :class="record.urgency"><text>{{ record.urgency === 'high' ? '紧急' : record.urgency === 'medium' ? '较急' : '一般' }}</text></view>
          </view>
        </view>
        <view class="info-item"><text class="item-label">具体位置</text><text class="item-value">{{ record.location }}</text></view>
        <view class="info-item"><text class="item-label">联系人</text><text class="item-value">{{ record.contactName }}</text></view>
        <view class="info-item"><text class="item-label">联系电话</text><text class="item-value phone">{{ record.contactPhone }}</text></view>
      </view>
    </view>

    <view class="detail-card">
      <view class="card-title"><text>问题描述</text></view>
      <view class="desc-box"><text>{{ record.description }}</text></view>
    </view>

    <view class="detail-card" v-if="record.images && record.images.length > 0">
      <view class="card-title"><text>现场照片</text></view>
      <view class="image-grid">
        <image v-for="(img, idx) in record.images" :key="idx" :src="img" mode="aspectFill" class="detail-image" @click="previewImage(idx)" />
      </view>
    </view>

    <view class="detail-card">
      <view class="card-title"><text>处理进度</text></view>
      <view class="progress-list">
        <view class="progress-item" :class="{ done: true }">
          <view class="progress-dot"></view>
          <view class="progress-info"><text class="progress-title">报修提交</text><text class="progress-time">{{ record.createTime }}</text></view>
        </view>
        <view class="progress-line" :class="{ done: record.status !== 'pending' }"></view>
        <view class="progress-item" :class="{ done: record.status !== 'pending' }">
          <view class="progress-dot"></view>
          <view class="progress-info">
            <text class="progress-title">维修派单</text>
            <text class="progress-time" v-if="record.assignTime">{{ record.assignTime }}</text>
            <text class="progress-time waiting" v-else>等待派单</text>
          </view>
        </view>
        <view class="progress-line" :class="{ done: record.status === 'completed' }"></view>
        <view class="progress-item" :class="{ done: record.status === 'completed' }">
          <view class="progress-dot"></view>
          <view class="progress-info">
            <text class="progress-title">维修完成</text>
            <text class="progress-time" v-if="record.completeTime">{{ record.completeTime }}</text>
            <text class="progress-time waiting" v-else>等待完成</text>
          </view>
        </view>
      </view>
    </view>

    <view class="detail-card" v-if="record.rating > 0">
      <view class="card-title"><text>用户评价</text></view>
      <view class="rating-box">
        <view class="rating-stars">
          <text v-for="n in 5" :key="n" class="star" :class="{ filled: n <= record.rating }">★</text>
        </view>
        <text class="rating-text" v-if="record.feedback">{{ record.feedback }}</text>
      </view>
    </view>

    <view class="action-bar" v-if="record.status !== 'completed'">
      <button class="btn-action assign" v-if="record.status === 'pending'" @click="assignOrder"><text>派单处理</text></button>
      <button class="btn-action complete" v-if="record.status === 'processing'" @click="completeOrder"><text>确认完成</text></button>
    </view>
  </view>
</template>

<script>
import { auth } from '@/utils/auth.js'
import request from '@/utils/request.js'

export default {
  data() {
    return {
      recordId: '',
      record: {
        id: '', category: '', location: '', contactName: '', contactPhone: '',
        description: '', images: [], urgency: 'low', status: 'pending',
        createTime: '', assignTime: '', completeTime: '', rating: 0, feedback: ''
      }
    }
  },

  onLoad(options) {
    if (!auth.isLoggedIn() || !auth.isAdmin()) {
      uni.redirectTo({ url: '/pages/login/login' })
      return
    }
    if (options.id) {
      this.recordId = options.id
      this.loadRecord(options.id)
    }
  },

  onShow() {
    if (this.recordId && auth.isLoggedIn() && auth.isAdmin()) {
      this.loadRecord(this.recordId)
    }
  },

  methods: {
    async loadRecord(id) {
      try {
        const res = await request.get(`/api/repairs/${id}/`)
        this.record = res.data || this.record
      } catch (e) {
        uni.showToast({ title: '工单不存在', icon: 'none' })
        setTimeout(() => { uni.navigateBack() }, 1500)
      }
    },

    async assignOrder() {
      uni.showModal({
        title: '确认派单',
        content: '确认将该工单派给维修师傅处理？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await request.post(`/api/repairs/${this.record.id}/assign/`)
              uni.showToast({ title: '派单成功', icon: 'success' })
              this.loadRecord(this.record.id)
            } catch (e) {
              uni.showToast({ title: '派单失败', icon: 'none' })
            }
          }
        }
      })
    },

    async completeOrder() {
      uni.showModal({
        title: '确认完成',
        content: '确认该工单已维修完成？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await request.post(`/api/repairs/${this.record.id}/complete/`)
              uni.showToast({ title: '已完成', icon: 'success' })
              this.loadRecord(this.record.id)
            } catch (e) {
              uni.showToast({ title: '操作失败', icon: 'none' })
            }
          }
        }
      })
    },

    previewImage(index) {
      uni.previewImage({ current: this.record.images[index], urls: this.record.images })
    },

    getCategoryIcon(value) {
      const map = { water: '水', door: '门', public: '公', appliance: '电', pipe: '管', other: '其' }
      return map[value] || '其'
    },

    getCategoryName(value) {
      const map = { water: '水电维修', door: '门窗维修', public: '公共设施', appliance: '家电维修', pipe: '管道疏通', other: '其他故障' }
      return map[value] || '其他'
    },

    getCategoryColor(value) {
      const map = { water: '#1890ff', door: '#52c41a', public: '#722ed1', appliance: '#fa8c16', pipe: '#13c2c2', other: '#8c8c8c' }
      return map[value] || '#8c8c8c'
    },

    getStatusText(status) {
      const map = { pending: '待处理', processing: '维修中', completed: '已完成' }
      return map[status] || status
    }
  }
}
</script>

<style>
.detail-container { min-height: 100vh; background: #f5f7fa; padding-bottom: 160rpx; }
.detail-header { background: linear-gradient(135deg, #722ed1 0%, #b37feb 50%, #91caff 100%); padding: 70rpx 30rpx 90rpx; position: relative; overflow: hidden; }
.detail-header::before { content: ''; position: absolute; top: -60rpx; right: -60rpx; width: 300rpx; height: 300rpx; background: rgba(255,255,255,0.08); border-radius: 50%; }
.detail-header::after { content: ''; position: absolute; bottom: -40rpx; left: -40rpx; width: 200rpx; height: 200rpx; background: rgba(255,255,255,0.05); border-radius: 50%; }
.header-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20rpx; position: relative; z-index: 1; }
.order-id { display: flex; align-items: center; }
.id-label { font-size: 24rpx; color: rgba(255,255,255,0.95); margin-right: 16rpx; font-weight: 600; background: rgba(0,0,0,0.15); padding: 4rpx 12rpx; border-radius: 8rpx; }
.id-value { font-size: 34rpx; color: #fff; font-weight: 800; font-family: 'Courier New', monospace; letter-spacing: 2rpx; text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.2); }
.order-status { padding: 12rpx 28rpx; border-radius: 48rpx; font-size: 24rpx; font-weight: 600; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.1); backdrop-filter: blur(10rpx); }
.order-status.pending { background: rgba(255,247,230,0.95); color: #faad14; }
.order-status.processing { background: rgba(230,247,255,0.95); color: #1677ff; }
.order-status.completed { background: rgba(246,255,237,0.95); color: #52c41a; }
.header-time { font-size: 24rpx; color: rgba(255,255,255,0.8); font-weight: 500; position: relative; z-index: 1; }
.detail-card { background: #fff; border-radius: 20rpx; margin: 20rpx 30rpx; padding: 32rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); border: 2rpx solid #f0f0f0; transition: all 0.3s ease; }
.detail-card:first-of-type { margin-top: -50rpx; position: relative; z-index: 10; }
.card-title { font-size: 32rpx; font-weight: 700; color: #1f1f1f; margin-bottom: 28rpx; padding-left: 20rpx; border-left: 8rpx solid #722ed1; display: flex; align-items: center; }
.info-list { display: flex; flex-direction: column; gap: 24rpx; }
.info-item { display: flex; justify-content: space-between; align-items: center; padding: 16rpx 0; border-bottom: 2rpx solid #f0f0f0; }
.info-item:last-child { border-bottom: none; }
.item-label { font-size: 28rpx; color: #8c8c8c; font-weight: 500; }
.item-value { font-size: 28rpx; color: #1f1f1f; font-weight: 600; }
.item-value.phone { color: #1677ff; }
.type-tag { display: flex; align-items: center; padding: 10rpx 22rpx; border-radius: 10rpx; font-size: 26rpx; font-weight: 600; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); }
.type-tag text:first-child { margin-right: 8rpx; font-weight: 800; }
.urgency-tag { padding: 10rpx 22rpx; border-radius: 10rpx; font-size: 24rpx; font-weight: 600; }
.urgency-tag.medium { background: #fff7e6; color: #faad14; }
.urgency-tag.high { background: #fff2f0; color: #ff4d4f; }
.desc-box { background: #f5f7fa; border-radius: 14rpx; padding: 28rpx; border-left: 6rpx solid #722ed1; }
.desc-box text { font-size: 28rpx; color: #595959; line-height: 1.7; font-weight: 500; }
.image-grid { display: flex; flex-wrap: wrap; gap: 20rpx; }
.detail-image { width: calc(33.333% - 14rpx); height: 220rpx; border-radius: 14rpx; object-fit: cover; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); transition: all 0.3s ease; }
.detail-image:active { transform: scale(0.95); box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.1); }
.progress-list { padding: 10rpx 0; }
.progress-item { display: flex; align-items: flex-start; position: relative; }
.progress-dot { width: 28rpx; height: 28rpx; border-radius: 50%; background: #f0f0f0; border: 6rpx solid #fff; box-shadow: 0 0 0 3rpx #f0f0f0; margin-right: 24rpx; margin-top: 6rpx; flex-shrink: 0; transition: all 0.3s ease; z-index: 2; }
.progress-item.done .progress-dot { background: #722ed1; box-shadow: 0 0 0 3rpx rgba(114,46,209,0.2); }
.progress-line { width: 3rpx; height: 50rpx; background: #f0f0f0; margin-left: 13rpx; transition: all 0.3s ease; }
.progress-line.done { background: #722ed1; }
.progress-info { flex: 1; padding-bottom: 28rpx; }
.progress-title { display: block; font-size: 28rpx; color: #1f1f1f; margin-bottom: 8rpx; font-weight: 600; }
.progress-time { display: block; font-size: 24rpx; color: #8c8c8c; font-weight: 500; }
.progress-time.waiting { color: #faad14; font-weight: 600; }
.rating-box { background: #f5f7fa; border-radius: 14rpx; padding: 28rpx; border-left: 6rpx solid #fadb14; }
.rating-stars { display: flex; gap: 12rpx; margin-bottom: 16rpx; }
.star { font-size: 40rpx; color: #e8e8e8; transition: all 0.2s ease; }
.star.filled { color: #fadb14; text-shadow: 0 2rpx 4rpx rgba(250,219,20,0.3); }
.rating-text { font-size: 28rpx; color: #595959; line-height: 1.6; font-weight: 500; }
.action-bar { position: fixed; bottom: 0; left: 0; right: 0; background: #fff; padding: 24rpx 30rpx; box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.08); display: flex; gap: 20rpx; border-top: 2rpx solid #f0f0f0; z-index: 100; }
.btn-action { flex: 1; height: 92rpx; border-radius: 48rpx; font-size: 30rpx; font-weight: 700; border: none; transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; }
.btn-action:active { transform: translateY(2rpx); }
.btn-action.assign { background: linear-gradient(135deg, #1677ff, #36cfc9); color: #fff; box-shadow: 0 4rpx 16rpx rgba(24,144,255,0.3); }
.btn-action.assign:active { box-shadow: 0 2rpx 8rpx rgba(24,144,255,0.2); }
.btn-action.complete { background: linear-gradient(135deg, #52c41a, #36cfc9); color: #fff; box-shadow: 0 4rpx 16rpx rgba(82,196,26,0.3); }
.btn-action.complete:active { box-shadow: 0 2rpx 8rpx rgba(82,196,26,0.2); }
</style>