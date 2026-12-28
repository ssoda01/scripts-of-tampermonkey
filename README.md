# scripts-of-tampermonkey

简单的脚本库 记录一些小工具 with chatgpt

## 推特只看原创内容

[greasyfork](https://greasyfork.org/zh-CN/scripts/479243-%E6%8E%A8%E7%89%B9%E5%8F%AA%E7%9C%8B%E5%8E%9F%E5%88%9B%E5%86%85%E5%AE%B9)

### Release Note

#### v1.1

2023-11-19

- 新增移动端适配 #1 感谢@windy1021

#### v1.2

2024-05-17

- 修复只匹配 twitter.com 开头 url，未匹配 x.com 开头 url 的问题 #6 感谢@Jayesslee1

#### v1.3

2026-12-16

- 适应推特新版DOM结构，解决因改版而脚本失效的问题。 #16 感谢@478554126-png
- 移除页面悬浮控制按钮，改为使用油猴官方菜单控制开关。为了更加丝滑无感的体验。

#### v1.4

2026-12-27

- 在html头部写入静态属性，记录脚本版本号。方便排查问题（不影响页面）

#### v1.5

2026-12-28
- 适配新版x-web的twitter。超级无敌感谢@478554126-png ❤️‍🔥

## wunderwelt price tool

[greasyfork](https://greasyfork.org/zh-CN/scripts/480734-wunderwelt-price-tool)

逛 wunderwelt 的时候，感觉都是日元换算很麻烦。于是就有了这个插件。

### 使用方法

1. 请在最右侧输入框输入当前汇率，输入完毕后可以按下回车。
2. 左侧按钮上显示出当前汇率。点击该按钮，会自动在页面上增加 CNY 价格标签。
   （没有汇率时按钮不会被激活）

不想看 CNY 价格的时候就刷新一下页面。

## boss 直聘批量屏蔽外包

[greasyfork](https://greasyfork.org/zh-CN/scripts/485051-boss%E7%9B%B4%E8%81%98%E6%89%B9%E9%87%8F%E5%B1%8F%E8%94%BD%E5%A4%96%E5%8C%85)

从网上搜了一下[常见外包公司汇总](https://blog.csdn.net/qq_43073558/article/details/120855582)，拿到调用搜索接口拿到它们的 encryptComId。
跑完脚本之后，会手动屏蔽 23 家公司。（然后 boss 会自动帮你追加屏蔽 786 家公司，显示在它的智能屏蔽的模块里。_2024 年 01 月 17 日时候是这个数，随着时间的推移不一定是 786。反正它会自动帮你屏蔽一系列关联公司就是了。_）

### Release Note

#### v1.2

2024-08-20

- update zp_token retrieval 超级无敌感谢@3kaiu ❤️‍🔥

#### v1.3

2024-09-24

- 修改 match 匹配规则 超级无敌感谢@i-square ❤️‍🔥

#### v1.4

2025-08-19

- 修复脚本的匹配URL，防止在部分情况下无法正常显示本脚本。（本次发版之前，我自己动手试了下，可以正常使用）


### 使用方法

1. 打开网页[boss 直聘-(右上角头像菜单)-隐私保护](https://www.zhipin.com/web/geek/privacy-set?)
2. 点击【自动获取 Token】
3. 点击【开始启动】
4. 运行完成，看到页面上显示的文本：“屏蔽列表添加成功，请刷新页面”后，刷新页面。

注意：为了你的账号安全，请不要在任何场合分享你的 token！

### 其他

- 外包列表在代码里变量为：companyNameCodeMap。
- 懒得写关闭面板之类的功能了，有意向的朋友可以一起建设。

### 屏蔽列表

#### 手动屏蔽 23 家公司

- 上海新致软件股份有限公司
- 东软集团股份有限公司
- 江苏海隆软件技术有限公司
- 亚信科技（中国）有限公司
- 深圳市网新新思软件有限公司
- ...

#### 智能屏蔽 786 家公司

- 北京中软国际科技服务有限公司
- 深圳软通动力科技有限公司
- 上海思芮信息科技有限公司
- 无锡文思海辉信息技术有限公司
- 中软国际科技服务有限公司成都分公司
- ...

## b 站动态评论批量点赞

[greasyfork](https://greasyfork.org/zh-CN/scripts/494083-b%E7%AB%99%E5%8A%A8%E6%80%81%E8%AF%84%E8%AE%BA%E6%89%B9%E9%87%8F%E7%82%B9%E8%B5%9E)

### 描述

b 站动态评论批量点赞（2.0全自动）。 解放双手，守护睡眠。
适配 https://www.bilibili.com/opus/_ 和 https://t.bilibili.com/_ 两种链接。

### 使用说明(2.0ver)

这个版本更新了全自动按钮

**只需点击【一键全自动】即可实现加载评论+预览点赞+批量点赞一条龙。**

喜欢手动操作的友友（真有这样的人吗）可以看手动操作说明：

1. 点击【加载全部评论】，查看所有评论。（因为 b 站默认一次最多显示 20 条评论。）
2. 点击【预览点赞】，查看点赞效果。
3. 点击【批量点赞】，会自动滚动到该条评论位置，并进行点赞。
   1. 此时请勿进行任何操作。
   2. 点赞完成后会有提示弹框通知操作完成。

操作完成后，请刷新页面。有时 b 站点赞数目会略有延迟，如果你觉得刷新完后点赞数有问题，请等待 3-5 秒，再次刷新。

~~反正有问题就刷新一下~~

### 联系我

[github](https://github.com/ssoda01/scripts-of-tampermonkey)

---

### Release Note
#### v2.1

2026-10-18

1. 增加操作间隔，防止风控。

#### v2.0

2026-10-18

1. 修复因为b站改成web components而进行的dom结构失效问题
2. 新增全自动按钮

#### v1.0

2024-05-05

为了守护主播的睡眠而诞生

## b站顶部直播跳转替换

#### v1.0

2025-06-30

替换 B 站顶部`直播`按钮为`💖直播💖`按钮，跳转链接修改为`直播关注列表`

### 使用说明
写的比较粗糙，有需要自己加工，欢迎pr

### 联系我

[github](https://github.com/ssoda01/scripts-of-tampermonkey)

## b站硬核会员答题辅助(火山方舟ver.)
#### v1.0

2025-09-09

B站硬核答题辅助，使用火山方舟的AI CHAT API


感谢项目💖 [HCLonely/bili-senior-newbie-qa](https://github.com/HCLonely/bili-senior-newbie-qa)

1. 在浏览器中打开[https://www.bilibili.com/h5/senior-newbie](https://www.bilibili.com/h5/senior-newbie/)的方式请参考[HCLonely/bili-senior-newbie-qa](https://github.com/HCLonely/bili-senior-newbie-qa)的项目。

2. 使用火山方舟，可以自由接入你想要的模型。在[这里查看你的key，并选择模型](https://api.volcengine.com/api-explorer?action=ChatCompletions)。

3. 火山方舟可以只充值5元，DeepSeek必须10元起充，选择火山方舟=选择了灵活。（而且白嫖额度很多，目前本人还是充值5.0，消费0.0，余额5.0）

4. 火山方舟可以送点钱给我吗

### 使用说明

- 进入页面之后，如果没出现提示输入【请输入你的火山CHAT API Key:】，就再刷新下（直到出现这个KEY的输入框）

- 写的比较粗糙，有需要自己加工，欢迎pr

### 联系我

[github](https://github.com/ssoda01/scripts-of-tampermonkey)

## Stage1极简爬楼

[greasyfork](https://greasyfork.org/zh-CN/scripts/561928-stage1%E6%9E%81%E7%AE%80%E7%88%AC%E6%A5%BC)

#### v1.0

2026-01-09

为 Stage1st 帖子页提供样式定制：极简模式，改色，缩略图。

### 使用说明
- 安装后，点击油猴插件按钮，在面板中选择`S1 样式：显示/隐藏悬浮面板`，进行样式配置。
- 个人推荐配置：
   - 隐藏用户信息区（左侧）
   - 图片缩略（200x200，点击放大）
   - 字太小的话请按 ctrl++
   - 极简模式（仅作者＋正文）
   - 页面宽度自适应窗口
   - 页面色改白色
   - 文本色改深灰/黑色
- 粗糙自用，欢迎pr