# Changelog

本项目的版本记录遵循简洁的人工维护格式。

## Unreleased

## 0.9.0 - 2026-12-12

### Added

- 在提取窗口直接下载透明 PNG，保留当前框选和修边结果。切换到白底预览不改变下载的透明通道，直接下载不会替换画布或改动草稿和撤销记录。
- 官网新增 25 秒演示和「用样图试试」。点击后才加载视频或虚构样图，英文首页提供英文字幕。

### Changed

- 优先显示完整提取结果，突出框选提示，折叠高级调整和修边工具。窄屏可以在原图与结果间切换。
- 「放到画布继续编辑」保留原有替换行为，并明确提示会替换当前内容。

### Maintenance

- Switch the Umami website ID in `index.html` to the project's own tracker (`VITE_UMAMI_WEBSITE_ID` can still override it at build time).
- Replace the bundled commercial STLiti (华文隶书) font with the open-source Ma Shan Zheng font (SIL OFL 1.1); Lishu options now use locally installed fonts first and fall back to Ma Shan Zheng.
- Remove the unused `rollup` dependency, upgrade `vue-i18n` to a stable release, and apply security fixes for production dependencies.
- Ignore local work folders that may contain private documents.

## 0.8.1 - 2026-09-19

- Load only the fonts selected in the document; remove unused startup font enumeration and wait for selected fonts before export.
- Add a bilingual extraction walkthrough with downloadable synthetic examples, crop/retouch comparisons, and direct tool links.
- Track privacy-scoped guide, extraction, export, and library success events through the existing Umami integration; exclude preview hosts and respect Do Not Track.
- Keep tutorial headings, example images, and tool links available in prerendered HTML.

## 0.8.0 - 2026-09-19

### Added

- 文档级撤销／重做与快捷键，连续拖动合并历史记录。
- 原图框选提取、擦除／恢复笔刷、修边笔画撤销。
- 本地印章库：命名、缩略图、搜索、复制、改名、删除恢复及备份导入导出。
- 按章体毫米尺寸与 DPI 导出，写入 PNG/JPEG 分辨率信息及 SVG 物理尺寸。
- 导出元数据自动回归检查及浏览器回归脚本。

### Fixed

- 导出预览使用独立快照画布，避免干扰编辑状态，并等待图片与 SVG 素材加载。
- 修正 SVG 格式说明：当前为内嵌 PNG 位图，不再宣称无损矢量。
- 防止旧提取请求覆盖新结果；备份先校验再原子导入。

## 0.7.1 - 2026-08-10

### Added

- 新增透明印章提取、圆形印章模板和 SVG 印章导出说明页，并提供对应英文页面。

### Changed

- 更新 GitHub 中英文 README，增加实用指南入口并说明构建时生成的站点地图范围。
- 同步 `SoftwareApplication` 结构化数据、README 徽章与包版本至 `0.7.1`。

## 0.7.0 - 2026-08-06

### Changed

- 重构编辑器主界面，将导出格式弹窗、模板元信息弹窗和首页 SEO 内容区拆分为独立组件。
- 将导出共享状态与逻辑提炼为 `useExportDock` 组合式模块，底部快速导出与导出弹窗共用同一份状态。
- 将常用模板预设配置生成提炼为 `useTemplatePresets` 组合式模块。
- 将本地自动草稿的保存、版本管理与恢复提炼为 `useLocalDraft` 组合式模块。
- 同步更新 SoftwareApplication 结构化数据、README 徽章与版本说明至 `0.7.0`。

## 0.6.1 - 2026-07-20

### Added

- 新增中英文界面切换，根据浏览器语言自动选择，并在本地记住用户选择。
- 新增完整英文 README，GitHub 仓库首页提供中英文文档入口。

### Changed

- 优化中英文 SEO 标题、页面描述、关键词、Open Graph、Twitter Card、HTML 语言声明和 JSON-LD 结构化数据。
- 完善导出、模板、属性、图片提取、关于、隐私、条款和联系页的英文文案。

## 0.6.0 - 2026-07-09

### Added

- 新增 DrawStamp Studio 印石风格品牌 logo，并同步提供站点 logo、favicon、PWA 图标、Apple Touch Icon 和社交预览图。
- 在首页 SEO 内容区、编辑器顶部和说明页侧栏增加克制的品牌露出，让 GitHub、搜索结果和网站界面保持一致。

### Changed

- 更新 SoftwareApplication 结构化数据、manifest、Open Graph 图片和 GitHub 展示素材中的品牌图像。
- 将项目版本更新为 `0.6.0`，作为 logo 与品牌系统升级版本。

## 0.5.0 - 2026-07-09

### Changed

- 升级 DrawStamp Studio 设计系统，进一步统一编辑器的纸感工作台、工具分组、状态区域和响应式细节。
- 同步 GitHub 仓库展示信息，将 README、package 元数据、结构化数据和社交预览源文件统一到 `DrawStamp_Studio` 新仓库地址。
- 更新 SEO 元数据与 sitemap 日期，保持公开站点、GitHub 仓库首页和搜索引擎入口一致。
- 补充 README 英文项目摘要，提升 GitHub 英文搜索和外部引用识别度。

### Fixed

- 修复元素列表删除或撤销后，画布绘制工具内部配置可能覆盖最新 store 配置的问题。
- 修复 GitHub 旧仓库地址在结构化数据、反馈链接和社交预览源文件中残留的问题。

## 0.4.0 - 2026-06-19

### Added

- 增加更完整的 GitHub 展示素材，更新 README 截图与社交预览图。
- 补齐多语言界面文案，避免字体样式和加载状态出现缺失 key。
- 增加首页 SEO 内容区、FAQ 结构化数据、基础说明路由和 Cloudflare Pages SPA 回退配置。
- 增加 Telegram 联系二维码，并将说明页联系方式统一为 Telegram 与 `fisherztz@gmail.com`。
- 增加 `InfoPageShell` 项目档案页框架，统一关于项目、隐私政策、服务条款和联系反馈页面。

### Changed

- 重塑编辑器视觉系统，统一为更克制、专业的纸感工作台风格。
- 优化顶部工具栏、模板库、画布工具分组、导出弹窗、图片提取弹窗和属性面板质感。
- 统一默认印章红色为 `#FF0015`，并收敛按钮、选中态、导出预览等颜色层级。
- 图片提取入口文案调整为“提取印章”，让功能意图更直接。
- 更新 sitemap、结构化数据、README 部署说明和基础安全响应头，保持 GitHub 展示与线上 SEO 信息一致。
- 清理关于、隐私、条款、联系页面中的旧项目名称、旧联系方式和旧邮箱信息。
- 统一“关于项目 / 联系反馈”入口命名，并将联系页反馈按钮改为“打开邮件草稿”。
- 优化说明页移动端导航和首页 SEO 内容区，让公开页面与编辑器质感更一致。

### Fixed

- 修正导出弹窗关闭后标尺、网格等画布状态容易被视觉流程干扰的问题。
- 清理旧版全局按钮样式残留，避免新旧界面风格混用。
- 修复 Vue I18n 将 Telegram 账号和邮箱中的 `@` 解析为 linked message 导致控制台报错的问题。

## 0.3.0 - 2026-06-18

### Added

- 增加 DrawStamp Studio 项目定位、README 截图、SEO 信息和社交预览图。
- 增加图片提取印章能力，支持拖拽上传、本地处理、透明 PNG 输出。
- 增加专业画布工具栏：缩放、适配窗口、重置视图、背景切换和导出区域。
- 增加常用模板入口和模板导入导出能力。
- 扩展模板库，新增公司公章、收讫专用章、业务专用章、报价专用章，并支持模板分类筛选。
- 增加基础设置与高级设置分区，让属性面板更清晰。
- 增加内置华文隶书字体资源。
- 增加本地自动草稿，保留最近 5 个版本，刷新页面后可继续当前编辑状态。

### Changed

- 优化编辑器三栏布局，弱化重复入口，左侧元素列表更专注于选择对象。
- 优化画布选中框、拖拽移动、中心辅助线和边界提示。
- 默认印章颜色调整为更稳定的红色。
- 导出体验调整为更接近专业编辑器的底部导出区域和下载弹窗，支持格式卡片、实时预览、倍数选择、白底 PNG 与高级尺寸设置。

### Fixed

- 修复适配窗口后印章和选择框偏移的问题。
- 修复提取印章后默认印章残留、位置调整异常等问题。
- 修复圆形章编码显示异常的问题。
- 修复字体选择中部分中文字体不可用的问题。

## 0.2.5 - 2026-06-12

### Added

- 增加 DrawStamp Studio 项目定位、README 截图、SEO 信息和社交预览图。
- 增加图片提取印章能力，支持拖拽上传、本地处理、透明 PNG 输出。
- 增加专业画布工具栏：缩放、适配窗口、重置视图、背景切换和导出区域。
- 增加常用模板入口和模板导入导出能力。
- 扩展模板库，新增公司公章、收讫专用章、业务专用章、报价专用章，并支持模板分类筛选。
- 增加基础设置与高级设置分区，让属性面板更清晰。
- 增加内置华文隶书字体资源。
- 增加本地自动草稿，保留最近 5 个版本，刷新页面后可继续当前编辑状态。

### Changed

- 优化编辑器三栏布局，弱化重复入口，左侧元素列表更专注于选择对象。
- 优化画布选中框、拖拽移动、中心辅助线和边界提示。
- 默认印章颜色调整为更稳定的红色。
- 导出体验调整为更接近专业编辑器的底部导出区域和下载弹窗，支持格式卡片、实时预览、倍数选择、白底 PNG 与高级尺寸设置。

### Fixed

- 修复适配窗口后印章和选择框偏移的问题。
- 修复提取印章后默认印章残留、位置调整异常等问题。
- 修复圆形章编码显示异常的问题。
- 修复字体选择中部分中文字体不可用的问题。

## 0.2.0 - 2026-06-11

### Added

- 完成 Cloudflare Pages 静态部署配置。
- 支持在线访问和 GitHub 仓库发布。
- 增加项目公开展示所需的 README、截图和部署说明。

## 0.1.0

### Added

- 基础电子印章绘制能力。
- 支持 Canvas 绘制、文字元素、图形元素和 PNG 导出。
