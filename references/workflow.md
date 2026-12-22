# 命令与工作表

从解压后的 yimai-studio 文件夹开始。示例使用 python，按本机环境替换成 python3 或指定解释器。需要 Python 3.10+。复核和混音需要 Node.js 22、带 ffprobe、AAC、libx264 的 FFmpeg。仅处理自己信任的本地文件。输出目录必须尚不存在。

## 新片

复制 fixtures/blank.json 到私有工作区，填入文案、每场镜头意图、声音与出处。空白模板故意不能通过检查。时间是从零起算的秒数，镜头起点递增，结束时间由下一镜或总长决定。字幕是 [入点, 出点, 口播]，不得重叠。documentary 每项来源要有 locator 原链接或档案定位、evidence 所支持的具体说法。rights 可用 original、cleared、pending。pending 允许内部审片，不能当作授权。表单只核对结构，不核实事实。

    python scripts/studio.py plan work/plan01 --plan work/my-story.json

查看 script.md 与 captions.srt。按分镜用自己的素材制作画面和声音。若已有无声 H.264 横版画面和独立整段混音，可合成审片版。此命令只复制视频轨，统一音量后编码 AAC，SRT 独立交付。

    python scripts/studio.py mux work/cut01 --plan work/my-story.json --video work/picture.mp4 --mix work/master.wav

若已剪好片子，用下面的只读检查。核验的是从计划导出的字幕，不能判断画面里是否已烧录或同音错字。

    python scripts/studio.py review work/report01 --plan work/my-story.json --video work/film.mp4

如果只有成片没有计划，以下两个命令分别做画面抽查和已有字幕检查。

    node scripts/review.mjs work/film.mp4 work/frames01 2 10.5
    python scripts/audit.py work/film.mp4 work/zh.srt

完整流程要求横版至少 1920×1080，主音视频轨时长差和视频与计划时长差均不超过 100 毫秒。FFmpeg 峰值低于 -65 dB 拒收。单用 Node 检查时阈值为 120 毫秒，仅排查全静音。单用 audit.py 仅检查短边。Node 检查单声道下混数据上限 128 MiB，适用于短片。出现失败请修正输入再用新目录重试。

## 跑示例

    cd demo
    npm ci
    cd ..
    python scripts/studio.py demo work/halfway01

首次安装依赖或获取 Remotion 的浏览器可能联网。确保本机有中文字体。默认生成带字幕、原创合成乐与音效的样片。要加自己的普通话旁白，把七段按序放到 work/voice/cue0.wav 至 cue6.wav，追加 --voices work/voice。干声须按时间表录制。轻微超时会加速，需超过 1.32 倍时拒收。另可追加 --music work/music.wav，使用至少 30 秒且有权使用的立体声配乐。旁白处会自动降低配乐，混音后请实听。有已经渲染的同版无声画面时可以追加 --video work/picture.mp4 来复用。

    python -m unittest discover -s scripts -v
    node --test scripts/review.test.mjs

测试只用合成媒体。任何失败产生的部分文件留在本机以便诊断。
