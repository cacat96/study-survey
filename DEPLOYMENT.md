# 部署到 Netlify + FaunaDB 指南

## 一、准备工作

### 1. 注册账号
- Netlify: https://app.netlify.com/
- FaunaDB: https://fauna.com/

### 2. 在 FaunaDB 中创建数据库

1. 登录 FaunaDB Dashboard
2. 点击 "Create Database"
3. 输入数据库名称（如：survey-db）
4. 选择 Region Group（建议选 Classic 或 离你最近的区域）
5. 点击 "Create"

### 3. 创建 Collection（集合）

1. 进入数据库后，点击左侧 "Collections"
2. 点击 "New Collection"
3. 名称填：`surveys`
4. 点击 "Create"

### 4. 创建 Index（索引）

1. 点击左侧 "Indexes"
2. 点击 "New Index"
3. 填写：
   - Collection: surveys
   - Index name: `all_surveys`
   - Terms: 留空
   - Values: 留空
   - 勾选 "Unique" 不需要
4. 点击 "Create"

### 5. 获取 API Key

1. 点击左侧 "Security"
2. 点击 "New Key"
3. Database: 选择刚才的数据库
4. Role: 选择 "Server"（或 Admin）
5. Key name: 随意填，如 "netlify-server-key"
6. 点击 "Save"
7. **重要**：复制生成的 secret（只显示一次！）

## 二、部署到 Netlify

### 方法一：连接 GitHub 仓库（推荐）

1. 将你的项目推送到 GitHub
2. 登录 Netlify
3. 点击 "Add new site" -> "Import an existing project"
4. 选择 GitHub
5. 授权并选择你的仓库
6. 在部署设置中：
   - Build command: `npm run build`
   - Publish directory: `dist`
7. 点击 "Deploy site"

### 方法二：拖拽部署（简单快速）

1. 本地运行：`npm run build`
2. 会生成 `dist` 文件夹
3. 登录 Netlify
4. 直接把 `dist` 文件夹拖到 Netlify 页面上
5. 等待部署完成

## 三、配置环境变量

1. 在 Netlify 站点中，进入 Site settings -> Environment variables
2. 添加变量：
   - Key: `FAUNADB_SECRET`
   - Value: 刚才在 FaunaDB 复制的 secret key
3. 保存后，重新触发一次部署（Deploys -> Trigger deploy）

## 四、验证部署

部署完成后，访问 Netlify 给你的域名：

- 首页显示「云端同步模式」标签说明配置成功
- 填写一份调研问卷，然后去「查看统计」看看数据是否保存
- 换一台设备/浏览器访问同一个网址，应该能看到刚才填写的数据

## 五、常见问题

### Q: 本地开发时数据存在哪里？
A: 本地开发（localhost）时，数据自动存在浏览器 LocalStorage 中。只有部署到 Netlify 后才会使用云端数据库。

### Q: 云端 API 失败了怎么办？
A: 系统有自动降级机制，如果云端 API 调用失败，会自动回退到本地 LocalStorage，保证功能正常使用。

### Q: 怎么清空所有数据？
A: 在「集体统计」页面点击右上角「清空数据」按钮。注意：这只会清除数据库中的所有记录。

### Q: 怎么限制只有老师能看统计？
A: 目前所有人都能访问统计页面。如果需要密码保护，可以：
   - 在 Netlify 中设置 Site Protection（密码保护）
   - 或者使用 Netlify Identity 身份验证

## 六、文件结构说明

```
├── netlify/
│   ├── functions/          # Netlify Functions (Serverless API)
│   │   ├── create-survey.ts    # 创建调研
│   │   ├── get-survey.ts     # 获取单个调研
│   │   ├── list-surveys.ts    # 获取所有调研
│   │   └── delete-survey.ts # 删除调研
│   └── utils/
│       ├── fauna-client.ts  # FaunaDB 客户端
│       └── types.ts        # 类型定义
├── netlify.toml            # Netlify 配置
├── .env.example           # 环境变量示例
└── src/
    └── utils/
        ├── api.ts           # 前端 API 调用
        └── storage.ts       # 存储层（云端优先，本地回退）
```
