# 时王二阶表盘 · Zi-O II Ridewatch

非官方的交互式 3D 网页项目，复现二阶表盘的顶部按钮、侧面旋钮和双盘拆合。

**V15 完整版** 使用与 V15 预览相同的表面贴图和六段录音。静态部署时请发布仓库根目录，保留 `assets/`、`src/`、`vendor/` 和根目录的页面文件。入口是 [index.html](./index.html)，无需构建或外部服务。首次按键或操作旋钮后启动播放。

## 本地启动

在安装了 Python 3 的电脑上，进入仓库根目录，运行以下命令。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

在浏览器打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。Windows 也可使用 `py -3` 代替 `python3`。页面使用 ES 模块，请通过 HTTP 打开。无需安装 npm 依赖或构建。按 Ctrl+C 停止服务。

## 玩法

| 动作 | 在模型上操作 | 页面按钮 |
| --- | --- | --- |
| 按顶键 | 按住左上银色按键，松手回弹。连续按下会轮换启动和形态介绍两种提示 | 按顶键 |
| 滑开表盖 | 点击右侧旋钮，或在把玩视角上下拖动旋钮。在旋钮特写中，沿外圈顺时针拖动约 30° | 拧旋钮 |
| 分开双盘 | 表盖向右滑开后，抓住左盘向左拉或右盘向右拉。触屏也可以双指分别按住两盘再拉开 | 拔开双盘 |
| 合上双盘 | 将两盘向内推合，表盖仍保持打开 | 合上双盘 |
| 收回表盖 | 在把玩视角将表盖向左推回 | 推回表盖 |

旋钮没拧到位就松手，只会回弹。拧到位后，松手时旋钮复位，表盖留在右侧。**拧旋钮只会滑开表盖，拆分双盘需要单独操作。** 完全复位时，先合上双盘，再推回表盖。

- 拖动空白处旋转视角，滚轮或双指缩放。右键拖动或按住 Shift 拖动可平移。
- 双击空白处恢复当前视角。下拉菜单可切换正面、背面、顶部和部件特写，分离后可查看触点。
- 用 Tab 选中操作按钮，再用空格或 Enter 操作。音效可以关闭。
- 当前标签页会在会话存储可用时记住视角、开合状态和音效设置。

## 版本与素材

- 默认启动语音、形态介绍、分离音和旋钮声来自 [LovekovGaming 的 Kamen-Rider-Craft-Sounds](https://github.com/LovekovGaming/Kamen-Rider-Craft-Sounds) v2026.11.22 资源包，经转码用于浏览器播放。
- 「清晰版」切换启动和分离两段录音，形态介绍和机械音保持不变。`call.mp3`、`split.mp3` 来自 [vga19pc240019 的 Scratch 项目](https://scratch.mit.edu/projects/1221963662/)，做了电平匹配和转码，按 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) 标注来源和改编。第三方原始录音及图案的权利归各自权利人。
- 正面及银色外圈使用 V15 的 `assets/art.webp`，背部标签和编号由模型几何生成。
- 装填、待机和变身流程所需的音效已做过素材调研。尚未实现腰带、装填联动、待机和变身流程。

## 文件与依赖

| 路径 | 用途 |
| --- | --- |
| [index.html](./index.html)、[style.css](./style.css)、[dial.svg](./dial.svg) | 页面、样式和图标 |
| [src/main.js](./src/main.js) | 场景、交互、复位和视角 |
| [src/model/ridewatch.js](./src/model/ridewatch.js) | V15 的左右盘和滑盖几何，运行时构建，无需另找 GLB |
| [src/finish.js](./src/finish.js)、[src/audio.js](./src/audio.js) | 加载贴图和播放录音 |
| [src/software.js](./src/software.js) | 无硬件 WebGL 加速时的 Canvas 软件渲染 |
| [vendor/three/](./vendor/three/) | Three.js 0.160.0 浏览器模块，附 [MIT 许可](./vendor/three/LICENSE) |
| [src/model/letters.js](./src/model/letters.js) | 背面刻字使用的 Noto Sans CJK JP 字形轮廓子集，附 [SIL OFL 1.1](./src/model/OFL.txt) |

第三方许可仅适用于各自文件。本项目暂未选择开源许可证。未附带完整资源包和原始参考照片。该项目不隶属于万代或东映。
