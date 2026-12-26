# KIOS Web — KIOS64 2.18.0 (x86_64) 浏览器在线体验

在浏览器中直接体验自研 **KIOS64 2.18.0（Wenzhou）** 桌面操作系统（**仅 64 位 x86_64**），基于 QEMU Wasm（TCG）运行，无需后端服务器。

## 使用方式

- 打开线上页面：`https://etqwfd.github.io/KIOS-web/`（或本地 HTTP 服务打开 `index.html`）
- 初始状态：已完成 2.18 初始化（管理员 `KIADIM` 免密、默认中文），启动完成后点击“登录”进入桌面
- 首次加载：下载 `KIOS.img.gz`（约 15.5 MB）+ `qemu-system-x86_64.wasm.gz`（约 13.7 MB），总计约 29.2 MB，之后优先读 Cache Storage
- 解压与启动：`DecompressionStream('gzip')` 流式解压 64 MB 镜像到内存，QEMU Wasm 启动后点击画面“登录”进入桌面

## 本轮 2.18.0 站点更新

1. **镜像更新**：`KIOS.img` / `KIOS.img.gz` 替换为 2.18.0 在干净 64 MB 盘上真实安装、完成 OOBE 并停留在登录界面的预初始化镜像（登录页版本 `KIOS64 2.18.0`）。
2. **缓存版本 bump**：`CACHE_NAME` 升至 `kios64-web-cache-v7`；镜像、Wasm、ROM 缓存键更新为 `?v=2.18.0`。
3. **镜像大小同步**：`IMG_GZ_SIZE = 15485021`（约 15.5 MB）；Wasm 约 13.7 MB；首次总下载约 29.2 MB。
4. **页面文案与更新内容**：标题、版本徽章、快速上手、2.18 更新内容与页脚更新为 KIOS64 2.18.0 / Wenzhou，并如实列出未完成边界。

## KIOS64 2.18.0 系统更新内容

- **动态链接闭环**：inode 去重、openat dirfd、默认环境 `HOME/PATH/TERM/DISPLAY/LD_BIND_NOW`；补 `readv/sendto/recvfrom/sendmsg/recvmsg`；`hello-dlopen` 验证 DT_NEEDED、符号版本、dlopen/dlsym/dlclose、缺失库返回 NULL。
- **MIT-SHM 2.18 + 真实 libX11 客户端**：`x11-shm-client` 完成握手、QueryVersion 1.2、SysV shmget/shmat、两次 240×240 ShmPutImage、Detach、shmdt、IPC_RMID 并 exit 0；运行期双帧窗口实时可见。
- **任务栏托盘宿主**：`_NET_SYSTEM_TRAY_S0` 选择所有权 + 悬浮托盘条（缩略图/标题）；点击托盘条提升被降到终端后的 X11 窗口，客户端收到 ButtonPress。
- **64KB gzip→tar 流式安装**：流式 DEFLATE 解码（64KB 窗口）+ tar_stream → `fs_stream_append`；`streamtest` 实测 12,154,880 字节 / 113 文件；reset 完整重置使用该路径。
- **AC97 音频驱动**：PCI 8086:2415、mixer 复位、48kHz S16LE 立体声 BDL DMA 播放提示音。
- **浅色 OOBE 入口**：欢迎页右上角明暗切换并持久化，重启后保持浅色登录/桌面。
- **如实边界**：TLS/HTTPS 证书校验、已装盘 GRUB 图形主题、Electron/QQ/微信 2.x 未打通；Linux ABI 仍为前台执行，X11 运行期用按需合成保持可见可交互，不是抢占式并行桌面。

## 文件结构

```
index.html                  唯一入口：KIOS64 2.18.0 x86_64 在线体验（QEMU Wasm）
coi-serviceworker.js        跨源隔离 Service Worker
kios64.html                 兼容跳转页
assets/                     站点样式与静态资源
KIOS.img / KIOS.img.gz      64 MB 预初始化镜像 / 15.5 MB gzip 压缩镜像
```

- 网页镜像停留在登录界面，管理员免密；它不是完整 QQ 运行环境，2.18 仍未打通 Electron/QQ 的 P0 依赖。
