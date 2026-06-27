# 社区便民报修小程序 - 前端 (API版本)

## 项目简介
基于 uni-app + Vue3 开发的社区便民报修登记小程序前端，对接 Django + MySQL 后端 API。

## 技术栈
- 框架：uni-app (Vue3)
- 样式：CSS（rpx适配）
- 数据交互：HTTP API (RESTful)
- 认证：JWT Token
- 后端：Django + Django REST Framework + MySQL

## 项目结构
```
community-repair-uniapp/
├── pages/
│   ├── login/login.vue          # 登录/注册/忘记密码
│   ├── user/index.vue            # 用户端：报修表单 + 我的记录
│   ├── admin/index.vue           # 管理端：工单列表 + 统计
│   └── admin/detail.vue          # 管理端：工单详情
├── utils/
│   ├── auth.js                   # 登录状态管理 (JWT)
│   └── request.js                # HTTP请求封装
├── App.vue
├── main.js
├── manifest.json
├── pages.json
├── index.html
└── vite.config.js
```

## 配置说明

### 修改后端地址
编辑 `utils/request.js` 中的 `BASE_URL`：

```javascript
const BASE_URL = 'http://localhost:8000'  // 后端Django地址
```

### 开发环境代理
`vite.config.js` 已配置代理，开发时前端请求 `/api` 会自动转发到后端。

## 快速开始

1. 确保后端服务已启动（见后端 README）
2. HBuilderX 导入项目
3. 运行到浏览器（H5模式）
4. 选择角色登录：
   - 管理员：admin / admin123
   - 用户：先注册再登录

## 功能说明

| 角色 | 功能 |
|------|------|
| **居民用户** | 分步报修表单、图片上传、状态跟踪、服务评价、忘记密码 |
| **物业管理员** | 工单统计、筛选排序、派单处理、确认完成、详情查看 |

## API 接口

所有接口通过 `utils/request.js` 统一封装，自动携带 JWT Token。

### 用户接口
- `POST /api/users/register/` - 注册
- `POST /api/users/login/` - 登录
- `POST /api/users/forgot/` - 忘记密码
- `GET /api/users/info/` - 获取用户信息

### 报修接口
- `GET /api/repairs/` - 工单列表
- `POST /api/repairs/` - 提交报修
- `GET /api/repairs/<id>/` - 工单详情
- `POST /api/repairs/<id>/assign/` - 派单
- `POST /api/repairs/<id>/complete/` - 完成
- `POST /api/repairs/<id>/feedback/` - 评价
- `POST /api/repairs/upload/` - 上传图片
