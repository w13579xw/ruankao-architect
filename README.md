# 软考高级 · 系统架构设计师零基础备考站（手机 & 电脑多端版）

纯静态前端应用，零后端依赖，每位访问者的学习打卡、刷题记录、错题本和论文草稿均独立保存在各自的浏览器本地（支持 JSON 备份/恢复跨设备同步）。

## 公网部署方式（任选一种，免费获得 HTTPS 永久链接）

### 方案 A：腾讯云 EdgeOne Pages / Cloudflare Pages（推荐国内手机+电脑直连）
1. 将本目录（`软考备考站`）直接打包为 ZIP 或推送到 GitHub 仓库。
2. 登录 **腾讯云 EdgeOne Pages**（国内访问极快）或 **Cloudflare Pages**，选择「直接上传静态文件」或关联仓库。
3. 构建命令留空，输出目录填 `.`，发布后即可获得 `https://...` 链接，手机微信/浏览器、电脑端均可直接打开！

### 方案 B：GitHub Pages（已内置自动部署工作流）
```bash
git init -b main
git add .
git commit -m "init: 软考系统架构设计师备考站"
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```
推送后在 GitHub 仓库 `Settings → Pages → Source` 选择 **GitHub Actions**，1 分钟即可生成 `https://<你的用户名>.github.io/<仓库名>/` 公网链接。

### 方案 C：同一 Wi-Fi 下手机立即预览
在本目录运行：
```powershell
python -m http.server 8080 --bind 0.0.0.0
```
手机连接同一 Wi-Fi 后，浏览器访问 `http://<本机局域网IP>:8080` 即可测试。
