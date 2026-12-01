# NETFUN LAB · 计算机网络刷题台

一个纯前端、离线可用的计算机网络刷题项目。题库已全量导入 `题库` 文件夹中的期末模拟题、Link and Switch、NETFUN、C1/Wk2、Router and IP、DNS、C3+C4、Layer4+5 等文档中可结构化的题目，并收录王道《计算机网络考研复习指导》第 1–6 章全部 564 道选择题与 79 道综合应用题。题目来自王道教材的均带 **王道** 标记。

## 打开方式

直接双击 `index.html`，用 Chrome / Edge 打开即可。不需要安装依赖，也不需要启动服务器。

> 练习记录、错题本、模考历史保存在浏览器的 `localStorage` 中（键名 `netfun_practice_v1`）。换浏览器或清理浏览器数据会丢失记录。

## 功能

### 1. 分块练习
- 按 6 个章节（体系结构与性能、物理层、数据链路层、网络层、传输层、应用层）分块。
- 也支持按题型练习：单选、多选、填空、判断、大题。
- 每块最多抽 12 题；提交后立即显示答案、解析和知识点，适合边学边练。

### 2. 知识点
- 53 个知识点标签：6 个章标签、28 个王道小节标签、19 个关键词标签（TCP、IP 地址与子网、IP 分片、路由与转发、DNS、HTTP 等）。
- 每个知识点都有中文讲解、英文讲解和对应的王道 B 站视频链接。
- 点知识点卡片查看讲解，点“练习”直接进入专项练习。
- 知识点卡片显示题目数量与当前正确率。

### 3. 随机期末练习
- 从题库随机抽 22 题，约为完整期末卷（44 题）的一半：
  - 单选题 8 题
  - 多选题 4 题
  - 填空题 4 题
  - 判断题 2 题
  - 大题 4 题
- 限时 60 分钟，题号面板可跳题。
- 客观题自动判分；大题提交后对照参考答案，点击“算我对 / 算我错”计入总分。
- 答错的题自动进入错题本。

### 4. 错题本
- 自动收集练习和模考中的错题。
- 支持重做、展开答案、移出错题本、清空错题本。
- 按最近出错时间排序。

### 5. 中英双语
- 右上角可切换 **中英 / 中 / EN** 三种显示模式，选择会记住。
- 每道题的题干、选项、答案、解析都有中文和英文两版。
- 王道题目以中文原题 + 英文翻译显示；英文题库题以英文原题 + 中文翻译显示。
- 说明：英文由机器翻译生成，专业术语已尽量保留；若译文与教材表述有出入，以中文原题/王道教材为准。

### 6. 知识点讲解与 B 站视频
- 每条题目下方有“📖 知识点讲解”和“▶ B站视频”入口。
- 讲解弹窗包含：中文讲解、English explanation、对应知识点的王道 B 站视频。
- 视频使用 `BV19E411D78Q` 播放列表：<https://www.bilibili.com/video/BV19E411D78Q>
- 按章节/知识点定位到对应分 P；例如 CSMA/CA 定位到 `p=34`。
- 知识点页面也可以直接打开讲解，再开始专项练习。

### 7. 访客档案
- 第一次打开时自动创建一个访客档案（如 `V-ABC123`），记录只属于该访客。
- 同一浏览器可以新建/切换多个访客档案，适合多人共用一台电脑。
- 点击左下角“访客档案”可以：
  - 修改昵称
  - 切换访客
  - 导出 JSON 备份
  - 导入 JSON（会创建为一个新访客，不会覆盖当前档案）
  - 清空当前访客记录

> 记录保存在浏览器 `localStorage` 的 `netfun_profiles_v2` 中，当前访客 ID 存在 `netfun_visitor_v2`。换设备、换浏览器或换域名不会自动同步，请用导出/导入迁移。

## 部署到 GitHub Pages

这是一个纯静态项目，可以直接放到 GitHub Pages，不需要服务器。

1. 新建 GitHub 仓库，把 `practice-app` 文件夹（或整个 `题库` 文件夹）上传。
2. 仓库 Settings → Pages → Build and deployment：
   - Source 选 **Deploy from a branch**
   - Branch 选 `main`，目录选 `/ (root)`，保存。
3. 如果 `practice-app` 在仓库根目录，访问：
   `https://<用户名>.github.io/<仓库名>/practice-app/`
   如果整个 `题库` 在根目录，访问：
   `https://<用户名>.github.io/<仓库名>/practice-app/`
   或通过快捷页 `https://<用户名>.github.io/<仓库名>/刷题台.html`
4. 同一个 GitHub Pages 域名下，每个访问者的浏览器各自保存自己的访客档案与答题记录，互不影响。

注意事项：

- **不需要数据库**：每个访问者的记录在自己的浏览器里，符合“每个访问者可以记录答题记录”的要求。
- **不是账号系统**：同一台电脑多人共用一个浏览器时，需要手动“新建访客/切换访客”来区分；清理浏览器数据会丢失记录。
- **跨设备同步**：GitHub Pages 是纯静态托管，无法自动同步；可用“导出记录 JSON / 导入记录”迁移。若需要登录后跨设备同步，需要接 Supabase、Firebase 或自建后端。
- 更换仓库名、自定义域名或部署路径会改变浏览器 `origin`，旧记录不会自动出现；请先导出再导入。
- 项目中的 `.nojekyll` 用于避免 GitHub Pages 的 Jekyll 处理静态资源。

## 文件结构

```
practice-app/
├── index.html              # 页面骨架
├── .nojekyll               # GitHub Pages 静态资源标记
├── assets/
│   ├── style.css           # 视觉样式与响应式布局
│   └── app.js              # 练习、模考、错题本、访客档案逻辑
├── data/
│   └── questions.js        # 804 道题 + 53 个知识点（window.COURSE）
└── README.md
```

## 题库结构

`data/questions.js` 里每道题的核心字段：

```js
{
  id: "WD42-12",
  type: "single",           // single | multiple | fill | judge | big
  chapter: "ch4",
  tags: ["ch4", "sec4-2", "ip-addressing", "routing"],
  difficulty: 2,
  stem: "某路由器的路由表如下……",
  stem_zh: "某路由器的路由表如下……",
  stem_en: "A router has the following routing table ...",
  options: ["R1", "R2", "R3", "R4"],
  options_zh: ["R1", "R2", "R3", "R4"],
  options_en: ["R1", "R2", "R3", "R4"],
  answer: ["B"],
  explanation: "...",
  explanation_zh: "...",
  explanation_en: "...",
  knowledge: "sec4-2",
  video: "https://www.bilibili.com/video/BV19E411D78Q?p=48&...",
  source: "王道 · 4.2 IPv4",
  wangdao: true
}
```

- `single` / `multiple` / `judge`：`options` 为选项，`answer` 为正确选项字母数组。
- `fill`：`answer` 为每个空的答案数组，判分时忽略空格和大小写。
- `big`：`answer` 为参考答案，提交后自评。
- `stem_zh` / `stem_en`、`options_zh` / `options_en`、`explanation_zh` / `explanation_en` 分别保存中英文版本。
- `knowledge` 指向该题主知识点标签，`video` 为该题对应的王道 B 站分 P 链接。
- `wangdao: true` 的题目在界面中显示“王道”标记。

新增题目时，把对象追加到 `window.COURSE.questions` 即可；知识点在 `window.COURSE.knowledge` 中维护。

## 说明

- 题目保留原文，并额外提供中英文双语版本；界面支持“中英 / 中 / EN”切换。
- 英文译文由机器翻译生成，专业术语已尽量保留；若译文与教材表述有出入，以中文原题/王道教材为准。
- 随机期末的题量是参考 `计算机网络期末考模拟题（含答案）.docx` 的 44 题减半而来。
- 大题无法自动判分，采用“参考答案 + 自评”的方式，适合计算题和综合题。
- 个别王道题目依赖教材插图或含多个小问，OCR 文本可能不完整；此类题在题干中保留原文，建议对照原书。




