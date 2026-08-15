# 账号倒计时管理 · Vercel 部署教程

**部署在 Vercel + Vercel KV（Redis），永久免费**，全球 CDN 加速。
**不用命令行、不用 git，网页上传就完成。**

---

## 📦 项目文件

```
d:\计时管理系统\
├── index.html        # 前端页面
├── api\
│   └── data.js       # 后端 API（Vercel 自动识别）
├── package.json      # 依赖声明
└── README.md         # 本教程
```

---

## 🚀 部署步骤（5 分钟，永久免费）

### 第一步：注册 Vercel

打开 https://vercel.com/
- 点 **"Sign Up"**
- 选 **"Continue with GitHub"**（推荐）
- 如果你有 GitHub 账号，一键登录
- 如果没有 GitHub，用邮箱注册也行（随便什么邮箱）

⚠️ **不需要翻墙**，Vercel 国内直接能上。

### 第二步：上传代码（不用命令行！）

**方法 A：用 GitHub（推荐，能持续更新）**

1. 打开 https://github.com 登录
2. 点右上角 **"+" → "New repository"**
3. 名字填 `timer-system`，选 **Public**（私有也行但 Vercel 部署要授权）
4. 创建后，点 **"uploading an existing file"** 链接
5. 把整个 `d:\计时管理系统` 文件夹里的 **4 个文件**（index.html、package.json、api/data.js、README.md）拖进去上传
   - **注意**：要保留目录结构，`api/data.js` 不能改名字
6. 点 **"Commit changes"**

回到 Vercel：
1. 点 **"Add New Project"**
2. 选刚才的 `timer-system` 仓库
3. 点 **"Deploy"**（默认配置就行，不用改）

**方法 B：直接拖拽上传（最快）**

Vercel 还支持直接拖拽上传文件夹：
1. 把 `d:\计时管理系统` 整个文件夹**压缩成 zip**
2. 打开 https://vercel.com/new
3. 直接把 zip 拖到页面上
4. 自动部署完成

### 第三步：创建 Vercel KV 数据库

1. 进入你刚才部署的项目页面（Vercel Dashboard）
2. 顶部 tab → **"Storage"**
3. 点 **"Create Database"** → 选 **"KV"**
4. 名字随便填（比如 `timer-kv`）
5. 区域选 **"Hong Kong (hkg1)"** 或 **"Tokyo (hkg1)"**（离中国大陆最近）
6. 点 **"Create"**
7. 创建后，在 KV 页面 → 点 **"Connect to Project"** → 选你刚才的项目
8. 这样 KV 数据库就自动连到你的项目了 ✅

### 第四步：重新部署（让 KV 生效）

1. 回到项目 → **"Deployments"** tab
2. 点最新的部署 → 右上 **"⋯" → "Redeploy"**
3. 等待 30 秒重新部署完成

### 第五步：打开网站

1. 项目页面顶部会显示你的网址：`https://timer-system-xxx.vercel.app`
2. **点开它** 🎉
3. 第一次打开会弹出"请设置管理密码"的提示框
4. 设置一个密码（记住它！关闭浏览器后还需要）
5. 进入页面，开始使用！

---

## 🎯 部署后验证

打开网址，应该看到：
- 弹出密码设置框 → 设置密码 → 进入
- 顶部状态栏显示 "✓ 已加载 0 条"
- 点 **新增账号条目**，数据写入
- 用手机 / 朋友电脑访问同一网址，输入密码也能看到数据 ✅

---

## 🆘 常见问题

### Q1: 上传后部署失败 "Cannot find module '@vercel/kv'"

A: `package.json` 没传上去。检查 GitHub 仓库根目录**有没有 `package.json` 文件**。

### Q2: 打开页面报错 "fetch failed"

A: KV 没连到项目。回 **第三步**，确认 KV 已经 Connect 到项目，然后 **第四步** 重新部署。

### Q3: 忘记密码了怎么办？

A: 两种办法：
- **方法 1**：登录 Vercel → Storage → 你的 KV → 点 "Data" → 找 key 是 `app_password_v1` 的数据 → 删除它 → 重新打开网页（会再次让你设置密码）
- **方法 2**：Vercel 控制台 → Settings → Environment Variables → 暂时**没提供重置功能**，所以用方法 1 更简单

### Q4: 想完全取消密码保护（公开访问）

A: 改 `index.html`，把 `USE_PASSWORD = true` 改成 `USE_PASSWORD = false`。
⚠️ 但这样**任何人都能改你的数据**，建议保留密码保护。

### Q5: 部署在国内访问慢？

Vercel 在国内访问有时 200-500ms 延迟（因为没有国内 CDN）。
如果很在意速度，可以用 Cloudflare 加速：
1. 把域名绑到 Cloudflare（免费）
2. 域名指向 Vercel

或者**国内就用腾讯云开发**（但要付钱）。

### Q6: 怎么更新代码？

如果用 GitHub：
1. 修改 `d:\计时管理系统` 里的文件
2. GitHub 网页上传新文件
3. Vercel 自动重新部署（30 秒）

### Q7: 数据会丢吗？

不会。Vercel KV 持久化存储，免费版每天 10 万次读写，存 256MB 数据。
你一个人用，一辈子都用不完。

---

## 💰 真实费用

**Vercel Hobby（免费版）限额**：
- 函数调用：每天 10 万次
- Vercel KV 读写：每天 10 万次
- KV 存储：256MB
- 带宽：每月 100GB

**你一个人用 = 每天 < 50 次**，所有额度都用不完。
**结论：永久 ¥0**。

只在以下情况收费（你不会遇到）：
- 一天函数调用超过 10 万次
- 多人同时使用

---

## 📝 后续可加的功能

- 多用户密码（不同人不同密码）
- 操作日志
- 数据导入/导出
- 到期通知（邮件/微信）

随时告诉我你要加什么。