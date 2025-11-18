# NodeMonitor Frontend

基于 Vue3 + Naive UI 的资源监控系统前端

## 功能特性

- 🔐 用户认证（登录/注册）
- 👥 用户管理
- 🛡️ 角色权限管理
- 📊 系统监控（待实现）
- 🚨 告警管理（待实现）

## 技术栈

- Vue 3
- Vite
- Naive UI
- Vue Router
- Pinia
- Axios

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── components/          # 公共组件
├── layouts/            # 布局组件
│   └── MainLayout.vue  # 主布局
├── router/             # 路由配置
│   └── index.js
├── stores/             # Pinia 状态管理
│   ├── auth.js         # 认证状态
│   ├── user.js         # 用户管理
│   └── role.js         # 角色管理
├── utils/              # 工具函数
│   └── api.js          # API 请求封装
├── views/              # 页面组件
│   ├── auth/           # 认证页面
│   │   ├── Login.vue
│   │   └── Register.vue
│   ├── users/          # 用户管理
│   │   ├── UserList.vue
│   │   ├── CreateUser.vue
│   │   └── UserDetail.vue
│   ├── roles/          # 角色管理
│   │   ├── RoleList.vue
│   │   ├── CreateRole.vue
│   │   └── RoleDetail.vue
│   └── Dashboard.vue   # 仪表盘
├── App.vue
└── main.js
```

## API 接口

项目配置了代理，开发环境下会自动将 `/api` 请求代理到 `http://localhost:8000`。

### 认证接口

- `POST /api/v1/auth/login` - 用户登录
- `POST /api/v1/auth/register` - 用户注册
- `GET /api/v1/users/me` - 获取当前用户信息

### 用户管理接口

- `GET /api/v1/users/` - 获取用户列表
- `POST /api/v1/users/` - 创建用户
- `GET /api/v1/users/{user_id}` - 获取用户详情

### 角色管理接口

- `GET /api/v1/roles/` - 获取角色列表
- `POST /api/v1/roles/` - 创建角色
- `GET /api/v1/roles/{role_id}` - 获取角色详情

## 权限系统

系统基于角色的权限控制（RBAC），支持以下权限：

### 用户管理权限
- `user:read` - 查看用户
- `user:create` - 创建用户
- `user:update` - 更新用户
- `user:delete` - 删除用户

### 角色管理权限
- `role:read` - 查看角色
- `role:create` - 创建角色
- `role:update` - 更新角色
- `role:delete` - 删除角色

### 系统监控权限
- `monitor:read` - 查看监控数据
- `alert:read` - 查看告警信息
- `alert:manage` - 管理告警规则

## 开发说明

1. 所有 API 请求都通过 `src/utils/api.js` 封装的 axios 实例进行
2. 使用 Pinia 进行状态管理，支持持久化存储
3. 路由守卫会自动检查用户认证状态和权限
4. 组件使用 Naive UI，支持自动导入

## 待实现功能

- [ ] 用户编辑功能
- [ ] 角色编辑功能
- [ ] 用户删除功能
- [ ] 角色删除功能
- [ ] 系统监控页面
- [ ] 告警管理页面
- [ ] 个人资料页面
- [ ] 系统设置页面