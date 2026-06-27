<template>
  <view class="admin-container">
    <view class="admin-header">
      <view class="header-content">
        <view class="header-left">
          <text class="header-title">物业管理中心</text>
          <text class="header-subtitle">报修工单管理系统</text>
        </view>
        <view class="header-right" @click="logout">
          <view class="admin-badge"><text>管</text></view>
          <text class="logout-text">退出</text>
        </view>
      </view>
    </view>

    <view class="dashboard">
      <view class="stat-card total">
        <view class="stat-icon"><text>总</text></view>
        <view class="stat-info">
          <text class="stat-number">{{ stats.total }}</text>
          <text class="stat-name">全部工单</text>
        </view>
      </view>
      <view class="stat-card pending">
        <view class="stat-icon"><text>待</text></view>
        <view class="stat-info">
          <text class="stat-number">{{ stats.pending }}</text>
          <text class="stat-name">待处理</text>
        </view>
      </view>
      <view class="stat-card processing">
        <view class="stat-icon"><text>修</text></view>
        <view class="stat-info">
          <text class="stat-number">{{ stats.processing }}</text>
          <text class="stat-name">维修中</text>
        </view>
      </view>
      <view class="stat-card completed">
        <view class="stat-icon"><text>完</text></view>
        <view class="stat-info">
          <text class="stat-number">{{ stats.completed }}</text>
          <text class="stat-name">已完成</text>
        </view>
      </view>
    </view>

    <view class="filter-bar">
      <view class="filter-group">
        <view class="filter-btn" :class="{ active: filterStatus === 'all' }" @click="filterStatus = 'all'"><text>全部</text></view>
        <view class="filter-btn" :class="{ active: filterStatus === 'pending' }" @click="filterStatus = 'pending'">
          <text>待处理</text>
          <view class="badge" v-if="stats.pending > 0">{{ stats.pending }}</view>
        </view>
        <view class="filter-btn" :class="{ active: filterStatus === 'processing' }" @click="filterStatus = 'processing'"><text>维修中</text></view>
        <view class="filter-btn" :class="{ active: filterStatus === 'completed' }" @click="filterStatus = 'completed'"><text>已完成</text></view>
      </view>
      <view class="sort-btn" @click="toggleSort"><text>{{ sortByTime ? '最新' : '最早' }}</text></view>
    </view>

    <view class="order-list" v-if="filteredRecords.length > 0">
      <view class="order-card" v-for="(item, index) in filteredRecords" :key="item.id" @click="goDetail(item)">
        <view class="order-header">
          <view class="order-id">
            <text class="id-label">单号</text>
            <text class="id-value">{{ item.id }}</text>
          </view>
          <view class="order-status" :class="item.status"><text>{{ getStatusText(item.status) }}</text></view>
        </view>
        <view class="order-body">
          <view class="info-row">
            <view class="info-tag" :style="{ background: getCategoryColor(item.category) + '15', color: getCategoryColor(item.category) }">
              <text>{{ getCategoryIcon(item.category) }}</text>
              <text>{{ getCategoryName(item.category) }}</text>
            </view>
            <view class="urgency-tag" :class="item.urgency" v-if="item.urgency !== 'low'"><text>{{ item.urgency === 'high' ? '紧急' : '较急' }}</text></view>
          </view>
          <view class="info-row"><text class="info-label">位置</text><text class="info-value">{{ item.location }}</text></view>
          <view class="info-row"><text class="info-label">联系人</text><text class="info-value">{{ item.contactName }} {{ item.contactPhone }}</text></view>
          <view class="info-row"><text class="info-label">描述</text><text class="info-value desc">{{ item.description }}</text></view>
        </view>
        <view class="order-footer">
          <text class="order-time">提交时间 {{ item.createTime }}</text>
          <view class="action-btns">
            <view class="action-btn assign" v-if="item.status === 'pending'" @click.stop="assignOrder(item)"><text>派单</text></view>
            <view class="action-btn complete" v-if="item.status === 'processing'" @click.stop="completeOrder(item)"><text>完成</text></view>
          </view>
        </view>
      </view>
    </view>

    <view class="empty-state" v-else>
      <view class="empty-icon"><text>📋</text></view>
      <text class="empty-title">暂无工单</text>
      <text class="empty-desc">当前没有{{ filterStatus !== 'all' ? getStatusText(filterStatus) : '' }}的报修工单</text>
    </view>
  </view>
</template>

<script>
import { auth } from '@/utils/auth.js'
import request from '@/utils/request.js'

export default {
  data() {
    return {
      filterStatus: 'all',
      sortByTime: true,
      records: []
    }
  },

  computed: {
    stats() {
      return {
        total: this.records.length,
        pending: this.records.filter(r => r.status === 'pending').length,
        processing: this.records.filter(r => r.status === 'processing').length,
        completed: this.records.filter(r => r.status === 'completed').length
      }
    },
    filteredRecords() {
      let list = [...this.records]
      if (this.filterStatus !== 'all') {
        list = list.filter(r => r.status === this.filterStatus)
      }
      list.sort((a, b) => {
        const timeA = new Date(a.createTime ? a.createTime.replace(/-/g, '/') : 0)
        const timeB = new Date(b.createTime ? b.createTime.replace(/-/g, '/') : 0)
        return this.sortByTime ? timeB - timeA : timeA - timeB
      })
      return list
    }
  },

  onLoad() {
    if (!auth.isLoggedIn() || !auth.isAdmin()) {
      uni.redirectTo({ url: '/pages/login/login' })
      return
    }
    this.loadAllRecords()
  },

  onShow() {
    if (auth.isLoggedIn() && auth.isAdmin()) {
      this.loadAllRecords()
    }
  },

  methods: {
   async loadAllRecords() {
     try {
       const res = await request.get('/api/repairs/')
       // 兼容后端返回格式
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
        content: '确定要退出管理员账号吗？',
        success: (res) => {
          if (res.confirm) {
            auth.logout()
            uni.redirectTo({ url: '/pages/login/login' })
          }
        }
      })
    },

    toggleSort() { this.sortByTime = !this.sortByTime },

    goDetail(item) {
      uni.navigateTo({ url: `/pages/admin/detail?id=${item.id}` })
    },

    async assignOrder(item) {
      uni.showModal({
        title: '确认派单',
        content: '确认将该工单派给维修师傅处理？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await request.post(`/api/repairs/${item.id}/assign/`)
              uni.showToast({ title: '派单成功', icon: 'success' })
              this.loadAllRecords()
            } catch (e) {
              uni.showToast({ title: '派单失败', icon: 'none' })
            }
          }
        }
      })
    },

    async completeOrder(item) {
      uni.showModal({
        title: '确认完成',
        content: '确认该工单已维修完成？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await request.post(`/api/repairs/${item.id}/complete/`)
              uni.showToast({ title: '已完成', icon: 'success' })
              this.loadAllRecords()
            } catch (e) {
              uni.showToast({ title: '操作失败', icon: 'none' })
            }
          }
        }
      })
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
.admin-container { min-height: 100vh; background: #f5f7fa; padding-bottom: 40rpx; }
.admin-header { background: linear-gradient(135deg, #722ed1 0%, #b37feb 50%, #91caff 100%); padding: 70rpx 30rpx 90rpx; position: relative; overflow: hidden; }
.admin-header::before { content: ''; position: absolute; top: -80rpx; right: -80rpx; width: 350rpx; height: 350rpx; background: rgba(255,255,255,0.08); border-radius: 50%; }
.admin-header::after { content: ''; position: absolute; bottom: -50rpx; left: -50rpx; width: 250rpx; height: 250rpx; background: rgba(255,255,255,0.05); border-radius: 50%; }
.header-content { display: flex; justify-content: space-between; align-items: flex-start; position: relative; z-index: 1; }
.header-left { flex: 1; }
.header-title { display: block; font-size: 44rpx; font-weight: 800; color: #fff; margin-bottom: 12rpx; text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1); letter-spacing: 2rpx; }
.header-subtitle { display: block; font-size: 26rpx; color: rgba(255,255,255,0.85); font-weight: 400; }
.header-right { display: flex; align-items: center; cursor: pointer; padding: 12rpx 24rpx; background: rgba(255,255,255,0.15); border-radius: 48rpx; backdrop-filter: blur(10rpx); transition: all 0.3s ease; }
.header-right:active { background: rgba(255,255,255,0.25); transform: scale(0.95); }
.admin-badge { width: 56rpx; height: 56rpx; border-radius: 50%; background: rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center; margin-right: 10rpx; }
.admin-badge text { color: #fff; font-size: 24rpx; font-weight: 700; }
.logout-text { font-size: 24rpx; color: rgba(255,255,255,0.9); font-weight: 500; }
.dashboard { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20rpx; margin: -50rpx 30rpx 30rpx; position: relative; z-index: 10; }
.stat-card { background: #fff; border-radius: 20rpx; padding: 32rpx; display: flex; align-items: center; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.08); border: 2rpx solid #f0f0f0; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); position: relative; overflow: hidden; }
.stat-card::before { content: ''; position: absolute; top: 0; left: 0; width: 8rpx; height: 100%; background: transparent; transition: all 0.3s ease; }
.stat-card.total::before { background: #1677ff; }
.stat-card.pending::before { background: #faad14; }
.stat-card.processing::before { background: #1677ff; }
.stat-card.completed::before { background: #52c41a; }
.stat-card:active { transform: translateY(-4rpx); box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.12); }
.stat-icon { width: 88rpx; height: 88rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; flex-shrink: 0; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); transition: all 0.3s ease; }
.total .stat-icon { background: #e6f7ff; }
.pending .stat-icon { background: #fff7e6; }
.processing .stat-icon { background: #e6f7ff; }
.completed .stat-icon { background: #f6ffed; }
.stat-icon text { font-size: 36rpx; font-weight: 800; }
.total .stat-icon text { color: #1677ff; }
.pending .stat-icon text { color: #faad14; }
.processing .stat-icon text { color: #1677ff; }
.completed .stat-icon text { color: #52c41a; }
.stat-info { flex: 1; }
.stat-number { display: block; font-size: 44rpx; font-weight: 800; color: #1f1f1f; margin-bottom: 8rpx; transition: all 0.3s ease; }
.stat-name { display: block; font-size: 24rpx; color: #8c8c8c; font-weight: 500; }
.filter-bar { display: flex; justify-content: space-between; align-items: center; padding: 0 30rpx; margin-bottom: 24rpx; }
.filter-group { display: flex; gap: 16rpx; }
.filter-btn { display: flex; align-items: center; padding: 18rpx 28rpx; background: #fff; border-radius: 48rpx; font-size: 26rpx; color: #595959; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); cursor: pointer; border: 2rpx solid #f0f0f0; font-weight: 500; position: relative; overflow: hidden; }
.filter-btn:active { transform: scale(0.95); }
.filter-btn.active { background: linear-gradient(135deg, #722ed1, #b37feb); color: #fff; font-weight: 700; box-shadow: 0 4rpx 16rpx rgba(114,46,209,0.25); border-color: transparent; }
.badge { background: #ff4d4f; color: #fff; font-size: 20rpx; border-radius: 50%; width: 36rpx; height: 36rpx; display: flex; align-items: center; justify-content: center; margin-left: 10rpx; font-weight: 700; box-shadow: 0 2rpx 6rpx rgba(255,77,79,0.3); animation: badgePulse 2s infinite; }
@keyframes badgePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
.sort-btn { padding: 18rpx 28rpx; background: #fff; border-radius: 48rpx; font-size: 26rpx; color: #595959; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); cursor: pointer; border: 2rpx solid #f0f0f0; font-weight: 500; transition: all 0.3s ease; }
.sort-btn:active { background: #f9f0ff; color: #722ed1; border-color: #722ed1; }
.order-list { padding: 0 30rpx; display: flex; flex-direction: column; gap: 24rpx; }
.order-card { background: #fff; border-radius: 20rpx; padding: 32rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); cursor: pointer; border: 2rpx solid #f0f0f0; transition: all 0.3s ease; position: relative; overflow: hidden; }
.order-card::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 6rpx; background: transparent; transition: all 0.3s ease; }
.order-card:active { transform: translateY(-4rpx); box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.08); }
.order-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24rpx; padding-bottom: 20rpx; border-bottom: 3rpx solid #e8e8e8; }
.order-id { display: flex; align-items: center; }
.id-label { font-size: 22rpx; color: #000000; margin-right: 12rpx; background: #e8e8e8; padding: 6rpx 14rpx; border-radius: 8rpx; font-weight: 700; border: 2rpx solid #bfbfbf; }
.id-value { font-size: 30rpx; color: #000000; font-weight: 800; font-family: 'Courier New', monospace; letter-spacing: 1rpx; }
.order-status { padding: 10rpx 24rpx; border-radius: 48rpx; font-size: 24rpx; font-weight: 600; transition: all 0.3s ease; }
.order-status.pending { background: #fff7e6; color: #faad14; }
.order-status.processing { background: #e6f7ff; color: #1677ff; }
.order-status.completed { background: #f6ffed; color: #52c41a; }
.order-body { margin-bottom: 24rpx; }
.info-row { display: flex; align-items: flex-start; margin-bottom: 16rpx; }
.info-tag { display: flex; align-items: center; padding: 10rpx 22rpx; border-radius: 10rpx; font-size: 24rpx; margin-right: 16rpx; font-weight: 600; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04); }
.info-tag text:first-child { margin-right: 8rpx; font-weight: 800; }
.urgency-tag { padding: 10rpx 22rpx; border-radius: 10rpx; font-size: 24rpx; font-weight: 600; }
.urgency-tag.medium { background: #fff7e6; color: #faad14; }
.urgency-tag.high { background: #fff2f0; color: #ff4d4f; }
.info-label { font-size: 26rpx; color: #595959; width: 120rpx; flex-shrink: 0; font-weight: 600; }
.info-value { flex: 1; font-size: 28rpx; color: #1f1f1f; font-weight: 600; }
.info-value.desc { color: #595959; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5; }
.order-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 20rpx; border-top: 2rpx solid #f0f0f0; }
.order-time { font-size: 24rpx; color: #595959; font-weight: 500; }
.action-btns { display: flex; gap: 16rpx; }
.action-btn { padding: 16rpx 36rpx; border-radius: 48rpx; font-size: 26rpx; font-weight: 600; transition: all 0.3s ease; border: none; }
.action-btn:active { transform: scale(0.95); }
.action-btn.assign { background: #e6f7ff; color: #1677ff; }
.action-btn.assign:active { background: #1677ff; color: #fff; }
.action-btn.complete { background: #f6ffed; color: #52c41a; }
.action-btn.complete:active { background: #52c41a; color: #fff; }
.empty-state { text-align: center; padding: 120rpx 40rpx; }
.empty-icon { width: 160rpx; height: 160rpx; background: linear-gradient(135deg, #f9f0ff, #f5f7fa); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 40rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06); border: 4rpx solid #f9f0ff; animation: float 3s ease-in-out infinite; }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10rpx); } }
.empty-icon text { font-size: 80rpx; }
.empty-title { display: block; font-size: 36rpx; color: #1f1f1f; font-weight: 700; margin-bottom: 16rpx; }
.empty-desc { display: block; font-size: 28rpx; color: #8c8c8c; font-weight: 500; }
</style>