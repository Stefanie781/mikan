# 🍊 Mikan 小橘

常驻 Mac 右下角的像素橘猫。你在任意应用里打字，它就用左爪敲键盘。你点鼠标，它就用右爪按鼠标。

[在线玩](https://stefanie781.github.io/mikan/) · [下载 Mac 版](https://github.com/Stefanie781/mikan/releases/latest)

![窗台上的小橘](preview.png)

### 键盘可视化

按住 W、A、S、D，橙色键帽会变红并下沉，头顶显示对应字母。可以试试 W + D，再单独松开 D。其他按键只触发敲击动作。按键提示在录屏或共享屏幕时也能看见。

![左侧是待机状态，右侧同时按下 W 和 D](keyboard.png)

### 在桌面陪你

适用于 macOS 13 及以上的 Apple 芯片 Mac。解压后打开 Mikan.app。窗口透明置顶，单击摸头，按住拖动，右键可以喂食、玩耍、睡觉、叫醒或退出。睡着时单击也可以叫醒它。

发布包仅做了本地临时签名，未经 Apple 公证，系统可能阻止首次打开。也可以用安装了 Xcode 命令行工具的 Mac 从源码构建。

```sh
git clone https://github.com/Stefanie781/mikan.git
cd mikan
bash mac/build.sh
open build/Mikan.app
```

### 在浏览器玩

打开在线页面或直接打开 docs/index.html。网页演示只响应当前页面内的按键和点击，跨应用联动请使用 Mac 版。拖动小橘可以沿窗台移动，右上角切换夜景。位置、睡眠和场景偏好保存在本地。桌面端和网页端各自保存状态。

### 联动原理

Mac 版约每秒 60 次查询 Core Graphics 中 W、A、S、D 四个物理键的按下状态，同时比较键盘与鼠标事件累计数。只在本机绘制，不转换成输入文本，不保存按键历史。短于一次采样间隔的轻点可能只触发普通敲击。小橘睡着时不显示联动。

### 项目结构

- docs/art.js 用 Canvas 绘制像素场景与逐帧动作。
- docs/app.js 处理交互和本地存储。
- mac/main.swift 使用 AppKit 和 WebKit 加载内置页面，处理窗口拖动和右键菜单。

网页版由 GitHub Pages 从 main 分支的 docs 目录发布。桌面版可离线运行。
