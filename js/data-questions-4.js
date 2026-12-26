// 题库第四部分：扩充数据库、OS、计组、网络、安全、信息系统、知识产权、运筹学 + 2018-2020英语真题（共40题）
window.QUESTIONS_PART4 = [
  // ================= 操作系统 & 计组 & 嵌入式扩充（10题） =================
  {
    id: "os-07",
    category: "操作系统",
    source: "2023公开卷 #3",
    beginner: false,
    question: "假设磁盘块与缓冲区大小相同，每个盘块读入缓冲区需 16μs，由缓冲区送至用户区需 5μs，用户区处理每块数据需 1μs。处理 10 个磁盘块的文件，采用单缓冲区需花费的时间为（ ）μs。",
    options: ["160", "161", "166", "211"],
    answer: 3,
    point: "单缓冲区时间计算公式",
    explanation: "必背套路公式！单缓冲区处理 N 块时间 = max(读入T, 处理C) + 传送M 为周期，但读入与传送不能并行，必须等缓冲区送完才能读下一块！所以单块周期 = T + M = 16 + 5 = 21μs。10块总时间 = 10 × (16 + 5) + 最后1块处理时间 1 = 211μs！"
  },
  {
    id: "os-08",
    category: "操作系统",
    source: "经典100题 #4",
    beginner: false,
    question: "磁道划分成 10 个物理块，每块放 1 个逻辑记录 R1~R10，磁盘旋转速度 30ms/周（读1块需3ms），单缓冲区每块处理时间 6ms。顺序紧挨存放时处理 10 块的最长时间为（ ）；优化间隔分布后最少时间为（ ）。",
    options: ["189ms；60ms", "208ms；109ms", "289ms；180ms", "306ms；90ms"],
    answer: 3,
    point: "磁盘旋转优化分布计算",
    explanation: "1块读取=3ms，处理=6ms（正好跨过2块）。\n• 顺序紧挨存放：读完R1(3ms)处理(6ms)时磁头已转过R2、R3，要再等 24ms 转回 R2，每块周期=30+3=33ms！前9块9×33 + 最后1块(3+6) = 297+9 = 306ms。\n• 优化分布（每两块间隔2块）：读完+处理恰好磁头对准下一块，每块只需 3+6=9ms，10块共 90ms！"
  },
  {
    id: "os-09",
    category: "操作系统",
    source: "2022年11月真题 #4",
    beginner: true,
    question: "在磁盘调度管理中，应先进行移臂调度，再进行旋转调度。若移动臂当前位于 20 号柱面，请求柱面包含 16、18、21、22 号，采用最短移臂调度算法（SSTF）时，最先响应的柱面是（ ）。",
    options: ["16 号柱面", "18 号柱面", "21 号柱面", "22 号柱面"],
    answer: 2,
    point: "最短移臂调度算法",
    explanation: "最短移臂 = 找距离当前柱面【最近】的！|21-20|=1 最小，因此先去 21 号柱面，再去 22 号，再回头去 18 号、16 号。"
  },
  {
    id: "os-10",
    category: "操作系统",
    source: "经典100题 #76",
    beginner: true,
    question: "在网络操作系统环境中，若用户 UserA 的文件或文件夹被共享后，则（ ）。",
    options: [
      "UserA 的安全性与未共享时相比将会有所提高",
      "UserA 的安全性与未共享时相比将会有所下降",
      "UserA 的可靠性与未共享时相比将会有所提高",
      "UserA 的方便性与未共享时相比将会有所下降"
    ],
    answer: 1,
    point: "文件共享安全常识",
    explanation: "常识送分题！文件一旦对外共享，暴露面增大，方便性提高了，但【安全性必然有所下降】。"
  },
  {
    id: "archhw-07",
    category: "计算机组成与体系结构",
    source: "经典100题 #10",
    beginner: true,
    question: "对计算机评价的主要性能指标有时钟频率、（ ）、运算精度和内存容量等；对数据库管理系统评价的主要性能指标有（ ）、允许索引数量和最大并发事务处理能力等。",
    options: [
      "丢包率；MIPS",
      "端口吞吐量；支持协议和标准",
      "可移植性；时延抖动",
      "数据处理速率；最大连接数"
    ],
    answer: 3,
    point: "计算机 vs 数据库性能指标",
    explanation: "丢包率、端口吞吐量、时延抖动是【网络设备】指标；【数据处理速率】属于计算机指标，【最大连接数】属于数据库指标。"
  },
  {
    id: "archhw-08",
    category: "计算机组成与体系结构",
    source: "经典100题 #42",
    beginner: true,
    question: "以下关于串行总线的说法中，正确的是（ ）。",
    options: [
      "串行总线一般都是全双工总线，适宜于长距离传输数据",
      "串行总线传输的波特率是总线初始化时预先定义好的，使用中不可改变",
      "串行总线是按位（bit）传输数据的，其数据的正确性依赖于校验码纠正",
      "串行总线的数据发送和接收是以软件查询方式工作"
    ],
    answer: 2,
    point: "串行总线特征",
    explanation: "串行总线可以半双工也可以全双工，排除 A；波特率可在通信中协商改变，排除 B；收发可用中断/DMA，排除 D。C 准确描述了串行按位传输与校验纠错。"
  },
  {
    id: "archhw-09",
    category: "计算机组成与体系结构",
    source: "经典100题 #43",
    beginner: false,
    question: "嵌入式系统设计一般要考虑低功耗，软件设计也要考虑低功耗设计，软件低功耗设计一般采用（ ）。",
    options: [
      "结构优化、编译优化和代码优化",
      "软硬件协同设计、开发过程优化和环境设计优化",
      "轻量级操作系统、算法优化和仿真实验",
      "编译优化技术、软硬件协同设计和算法优化"
    ],
    answer: 3,
    point: "嵌入式软件低功耗设计",
    explanation: "记住嵌入式软件低功耗三大技术手段：编译优化技术、软硬件协同设计、算法优化。"
  },
  {
    id: "archhw-10",
    category: "计算机组成与体系结构",
    source: "经典100题 #82",
    beginner: false,
    question: "混成系统是嵌入式实时系统的一种重要子类。以下关于混成系统的说法中，正确的是（ ）。",
    options: [
      "一般由离散分离组件并行组成，组件行为由计算模型控制",
      "一般由离散分离组件和连续组件并行或串行组成，组件之间的行为由计算模型进行控制",
      "一般由连续组件串行组成，组件行为由计算模型控制",
      "由离散和连续组件组成，组件行为由同步/异步事件管理"
    ],
    answer: 1,
    point: "混成系统定义",
    explanation: "顾名思义，“混成” = 既有【离散】组件又有【连续】组件，既可并行也可串行，行为由【计算模型】控制。"
  },
  {
    id: "archhw-11",
    category: "计算机组成与体系结构",
    source: "2022年11月真题 #10",
    beginner: true,
    question: "GPU 中集成了同时运行在 GHz 频率上的成千上万个计算核心，最新消费级/计算级 GPU 峰值性能可高达（ ）以上。",
    options: ["100 TFlops", "50 TFlops", "10 TFlops", "1 TFlops"],
    answer: 0,
    point: "GPU 算力常识",
    explanation: "2022年真题原题：高端 GPU（如 RTX 4090 / 数据中心卡）峰值算力已突破 100 TFlops。"
  },
  {
    id: "archhw-12",
    category: "计算机组成与体系结构",
    source: "易混淆知识点 #23",
    beginner: true,
    question: "关于存储架构 DAS、NAS 和 SAN 的对比，以下说法正确的是（ ）。",
    options: [
      "DAS 是网络共享存储，通过光纤通道访问",
      "NAS 是单机直连存储，通过 I/O 总线访问",
      "SAN 是网络共享存储，通过以太网或光纤通道访问，高性能低延迟",
      "SAN 设备成本最低且不能共享存储"
    ],
    answer: 2,
    point: "DAS vs NAS vs SAN",
    explanation: "DAS = Direct（单机直连总线）；NAS = Network（以太网文件级共享，易用成本适中）；SAN = Storage Area Network（光纤/高速网块级共享，高性能低延迟）。"
  },

  // ================= 数据库、网络、安全、信息系统、知识产权、运筹学扩充（15题） =================
  {
    id: "db-11",
    category: "数据库系统",
    source: "经典100题 #39",
    beginner: false,
    question: "给定关系 R(A,B,C,D,E) 与 S(A,B,C,F,G)，与关系代数表达式 π_{1,2,4,6,7}(σ_{1<6}(R⋈S)) 等价的 SQL 语句为：SELECT ( ) FROM R, S WHERE ( )。",
    options: [
      "R.A, R.B, R.E, S.C, G；R.A=S.A OR R.B=S.B OR R.C=S.C OR R.A<S.F",
      "R.A, R.B, D, F, G；R.A=S.A AND R.B=S.B AND R.C=S.C AND R.A<S.F",
      "R.A, R.B, R.D, S.C, F；R.A=S.A OR R.B=S.B OR R.C=S.C OR R.A<S.B",
      "R.A, R.B, R.D, S.C, G；R.A=S.A AND R.B=S.B AND R.C=S.C AND R.A<S.B"
    ],
    answer: 1,
    point: "关系代数转 SQL",
    explanation: "R⋈S 自然连接去掉 S 中重复的 A,B,C 列后，剩余 7 列依次为：1:R.A, 2:R.B, 3:R.C, 4:D, 5:E, 6:F, 7:G！所以第 1,2,4,6,7 列是 R.A, R.B, D, F, G；自然连接条件用 AND 连接，1<6 即 R.A<S.F！"
  },
  {
    id: "db-12",
    category: "数据库系统",
    source: "经典100题 #48",
    beginner: true,
    question: "为了优化系统性能需要进行参数调整：对于数据库系统，主要包括 CPU/内存使用状况、（ ）、日志文件大小等；对于应用系统，主要包括可用性、响应时间、（ ）等。",
    options: [
      "数据丢包率；支持协议和标准",
      "端口吞吐量；最大连接数",
      "数据处理速率；时延抖动",
      "查询语句性能；并发用户数"
    ],
    answer: 3,
    point: "数据库与应用性能调优",
    explanation: "数据库最核心的优化对象是【查询语句（SQL）性能】；应用系统最关注的核心负载指标是【并发用户数】。"
  },
  {
    id: "db-13",
    category: "数据库系统",
    source: "经典100题 #78-1",
    beginner: false,
    question: "给出关系 R(U,F)，U={A,B,C,D,E}，F={A→BC, B→D, D→E}。以下关于 F 说法正确的是（ ）。",
    options: [
      "F 蕴涵 A→B、A→C，但 F 不存在传递依赖",
      "F 蕴涵 E→A、A→C，故 F 存在传递依赖",
      "F 蕴涵 A→D、E→A、A→C，但 F 不存在传递依赖",
      "F 蕴涵 A→D、A→E、B→E，故 F 存在传递依赖"
    ],
    answer: 3,
    point: "传递函数依赖判断",
    explanation: "由 A→B 且 B→D 得 A→D；由 B→D 且 D→E 得 B→E；进而得 A→E。链条 A→B→D→E 是典型的传递依赖！"
  },
  {
    id: "net-07",
    category: "计算机网络",
    source: "经典100题 #8",
    beginner: true,
    question: "网络逻辑结构设计的内容不包括（ ）。",
    options: [
      "逻辑网络设计图",
      "IP 地址方案",
      "具体的软硬件、广域网连接和基本服务",
      "用户培训计划"
    ],
    answer: 3,
    point: "网络逻辑设计交付物",
    explanation: "逻辑网络设计产出拓扑图、IP 规划、安全方案、软硬件与服务选型；【用户培训计划】属于项目实施与运维管理阶段内容。"
  },
  {
    id: "net-08",
    category: "计算机网络",
    source: "经典100题 #9",
    beginner: true,
    question: "某企业通过一台路由器上联总部，下联 4 个分支机构，设计人员分配给下级机构一个连续的地址空间，采用一个子网或超网段表示。这样做的主要作用是（ ）。",
    options: ["层次化路由选择", "易于管理和性能优化", "基于故障排查", "使用较少的资源"],
    answer: 0,
    point: "路由汇聚与层次化路由",
    explanation: "把下级机构分配连续 IP 段，就能用一条汇总路由（CIDR 超网）代表全部下级网络，大幅缩小路由表，实现【层次化路由选择】。"
  },
  {
    id: "net-09",
    category: "计算机网络",
    source: "经典100题 #83",
    beginner: true,
    question: "Web 页面访问过程中，在浏览器发出 HTTP 请求报文之前不可能执行的操作是（ ）。",
    options: [
      "查询本机 DNS 缓存，获取主机名对应的 IP 地址",
      "发起 DNS 请求，获取主机名对应的 IP 地址",
      "发送请求信息，获取将要访问的 Web 应用",
      "发送 ARP 协议广播数据包，请求网关的 MAC 地址"
    ],
    answer: 2,
    point: "Web 访问完整网络流程",
    explanation: "发 HTTP 请求之前需要先查 DNS 拿 IP、发 ARP 拿网关 MAC、建立 TCP 三次握手；而“获取 Web 应用”本身就是 HTTP 请求发出去之后的事，不可能在发之前执行！"
  },
  {
    id: "net-10",
    category: "计算机网络",
    source: "经典100题 #84",
    beginner: true,
    question: "以下关于 DHCP 服务的说法中，正确的是（ ）。",
    options: [
      "在一个园区网中可以存在多台 DHCP 服务器",
      "默认情况下，客户端要使用 DHCP 服务需手动指定 DHCP 服务器地址",
      "默认情况下，DHCP 客户端自行选择本网段内的 IP 地址作为本地地址",
      "在操作系统中，DHCP 服务器功能默认开启"
    ],
    answer: 0,
    point: "DHCP 工作机制",
    explanation: "园区网为了高可用和负载均衡，完全可以部署多台 DHCP 服务器（划分不重叠的地址池）；客户端是发广播自动发现 DHCP 服务器的，无需手动指定地址。"
  },
  {
    id: "sec-07",
    category: "信息安全",
    source: "2022年11月真题 #20-21",
    beginner: true,
    question: "完整的信息安全系统至少包含三类措施：技术方面的安全措施、管理方面的安全措施和相应的（ ）。其中技术措施包含加密、数字签名、身份鉴别、访问控制、反病毒和（ ）。",
    options: [
      "用户需求；数据备份和数据测试",
      "政策法律；数据备份和灾难恢复",
      "市场需求；数据迁移和数据备份",
      "领域需求；数据迁移和数据测试"
    ],
    answer: 1,
    point: "信息安全三大措施",
    explanation: "完整信息安全三大支柱：技术措施 + 管理措施 + 【政策法律】；技术措施里包含【数据备份和灾难恢复】（没有“数据测试”这种说法）。"
  },
  {
    id: "is-07",
    category: "信息系统与新技术",
    source: "经典100题 #12",
    beginner: true,
    question: "组织信息化需求通常包含三个层次，其中（ ）需求的目标是提升组织的竞争能力；（）需求包含实现信息化战略目标、运营策略和人才培养三个方面；此外还有技术需求。",
    options: ["战略；运作", "发展；规划", "人事；营销", "财务；管理"],
    answer: 0,
    point: "组织信息化需求三层次",
    explanation: "必背三层次：战略需求（提升竞争力与可持续发展）→ 运作需求（实现战略、运营策略、人才培养）→ 技术需求（信息层与技术层集成完善）。"
  },
  {
    id: "is-08",
    category: "信息系统与新技术",
    source: "经典100题 #49-2",
    beginner: false,
    question: "霍尔三维结构的时间维将系统工程项目分为 7 个阶段，在（ ）阶段会做出研制方案及生产计划。",
    options: ["规划", "拟定", "研制", "生产"],
    answer: 2,
    point: "霍尔三维结构时间维",
    explanation: "时间维 7 阶段：规划 → 拟定方案 → 【研制】（做出研制方案及生产计划）→ 生产 → 安装 → 运行 → 更新。"
  },
  {
    id: "is-09",
    category: "信息系统与新技术",
    source: "2022年11月真题 #18",
    beginner: true,
    question: "数据资产的特征包括（ ）。\n①可增值 ②可测试 ③可共享 ④可维护 ⑤可控制 ⑥可量化",
    options: ["①②③④", "①②③⑤", "①②④⑤", "①③⑤⑥"],
    answer: 3,
    point: "数据资产核心特征",
    explanation: "记住核心判断：数据资产像金融资产一样具备【可控制、可量化、可变现/可增值、可共享】等经济属性，而“可测试、可维护”是软件代码的质量属性，不是资产属性！"
  },
  {
    id: "ip-07",
    category: "知识产权与运筹学",
    source: "经典100题 #36",
    beginner: true,
    question: "王某买了一幅美术作品原件，则他享有该美术作品的（ ）。",
    options: ["著作权", "所有权", "展览权", "所有权与其展览权"],
    answer: 3,
    point: "美术作品原件权利转移",
    explanation: "高频法律送分题！买画（美术作品原件）买到了画的【所有权】，同时法律特许原件所有人享有【展览权】，但著作权（署名、复制、改编等）仍归画家本人！"
  },
  {
    id: "ip-08",
    category: "知识产权与运筹学",
    source: "经典100题 #73",
    beginner: true,
    question: "某程序员接受 X 公司（软件著作权人）委托开发一个软件，三个月后又接受 Y 公司委托开发功能类似的软件，该程序员仅将受 X 公司委托开发的软件略作修改即提交给 Y 公司，此种行为（ ）。",
    options: ["属于开发者的特权", "属于正常使用著作权", "不构成侵权", "构成侵权"],
    answer: 3,
    point: "委托开发软件侵权判定",
    explanation: "题干明确指出 X 公司已是该软件的著作权人，程序员虽是原开发者，但未经著作权人许可将源码略改另售，明确【构成侵权】。"
  },
  {
    id: "ip-09",
    category: "知识产权与运筹学",
    source: "2022年11月真题 #66",
    beginner: true,
    question: "程序员甲将其编写完成的某软件程序发给同事乙讨论，之后甲放弃该程序决定重新开发，后来乙将该程序稍加修改并署自己名在技术论坛发布。以下说法正确的是（ ）。",
    options: [
      "乙的行为侵犯了甲对该程序享有的软件著作权",
      "乙行为未侵权，因为是交流学习目的",
      "乙未侵权，因为甲已放弃该程序",
      "乙修改了程序，因此乙享有著作权"
    ],
    answer: 0,
    point: "软件著作权保护",
    explanation: "甲开发完成即自动享有著作权，即便甲后续不用了，著作权也依然受法律保护。乙私自修改并署自己名发布，侵犯了甲的署名权与著作权。"
  },
  {
    id: "ip-10",
    category: "知识产权与运筹学",
    source: "2022年11月真题 #70",
    beginner: false,
    question: "某项目含 A(3天/赶工4万/天)、B(紧前A, 7天/赶工1万/天)、C(紧前A, 4天/赶工4万/天)、D(紧前C, 5天/赶工2万/天)，每天间接费用 4.5 万元（A可压2天、B可压4天、C可压2天、D可压3天）。以最低成本完成该项目需要（ ）天。",
    options: ["7 天", "9 天", "10 天", "5 天"],
    answer: 0,
    point: "关键路径赶工成本优化",
    explanation: "赶工口诀：只要【压1天关键路径增加的直接费 < 每天省下的间接费4.5万】，就值得压缩！\n① 原关键路径 A-C-D = 12天（A-B=10天）。\n② 先压 D 2天（2万<4.5万）→ 工期10天，此时 A-B 和 A-C-D 均为关键路径。\n③ 同时压 B 和 D 1天（1+2=3万<4.5万）→ 工期9天。\n④ 压两条路公共活动 A 2天（4万<4.5万）→ 工期7天！\n⑤ 再压需同时压 B+C（1+4=5万>4.5万），不划算，停在 7 天！"
  },

  // ================= 专业英语扩充（15题：2018、2019、2020 完整真题） =================
  {
    id: "en-11",
    category: "专业英语",
    source: "2020年11月真题 #71",
    beginner: true,
    question: "[2020英语真题-系统设计] The purpose of systems design is to specify a(n) ( 71 ), which defines the technologies to be used to build the proposed information systems.",
    options: ["physical model", "prototype system", "database schema", "application architecture"],
    answer: 3,
    point: "专业英语：应用架构",
    explanation: "系统设计的目的是确定定义所采用构建技术的【应用架构（application architecture）】。"
  },
  {
    id: "en-12",
    category: "专业英语",
    source: "2020年11月真题 #72",
    beginner: true,
    question: "[2020英语真题-系统设计] This task is accomplished by analyzing the data models and process models that were initially created during ( 72 ).",
    options: ["requirements analysis", "problem analysis", "cause-effect analysis", "decision analysis"],
    answer: 0,
    point: "专业英语：需求分析",
    explanation: "数据模型（E-R图）和过程模型（DFD）最初是在【需求分析（requirements analysis）】阶段创建的！"
  },
  {
    id: "en-13",
    category: "专业英语",
    source: "2020年11月真题 #73",
    beginner: true,
    question: "[2020英语真题-系统设计] The ( 73 ) is used to establish physical processes and data stores across a network.",
    options: ["entity-relationship diagram", "physical data flow diagram", "data flow diagram", "physical database model"],
    answer: 1,
    point: "专业英语：物理数据流图",
    explanation: "题干明确提到 establish physical processes and data stores（建立物理处理过程和数据存储），对应【物理数据流图（physical data flow diagram）】。"
  },
  {
    id: "en-14",
    category: "专业英语",
    source: "2020年11月真题 #74",
    beginner: true,
    question: "[2020英语真题-系统设计] To complete this activity, the analyst may involve a number of system designers and ( 74 ), which may be involved to help address business data, process, and location issues.",
    options: ["system users", "system analyst", "system owner", "project manager"],
    answer: 0,
    point: "专业英语：系统用户",
    explanation: "能够协助解决具体业务数据（business data）、流程和地点问题的角色是【系统用户（system users）】。"
  },
  {
    id: "en-15",
    category: "专业英语",
    source: "2020年11月真题 #75",
    beginner: true,
    question: "[2020英语真题-系统设计] The key inputs to this task are the facts, recommendations, and opinions solicited from various sources and the approved ( 75 ) from the decision analysis phase.",
    options: ["system architecture", "system proposal", "technical model", "business procedure"],
    answer: 1,
    point: "专业英语：系统建议书",
    explanation: "决策分析阶段（decision analysis phase）审批通过的正式产出文档是【系统建议书（system proposal）】。"
  },
  {
    id: "en-16",
    category: "专业英语",
    source: "2019年11月真题 #71",
    beginner: true,
    question: "[2019英语真题-数据库设计] During the systems analysis phase, you must decide how data will be organized, stored, and managed. A ( 71 ) is a framework for organizing, storing, and managing data.",
    options: ["data entity", "data structure", "file collection", "data definition"],
    answer: 1,
    point: "专业英语：数据结构",
    explanation: "组织、存储和管理数据的框架 = 【数据结构（data structure）】，下文也提到 unified data structure。"
  },
  {
    id: "en-17",
    category: "专业英语",
    source: "2019年11月真题 #72",
    beginner: true,
    question: "[2019英语真题-数据库设计] One of the potential problems existing in a file process environment is ( 72 ), which means that data common to two or more information systems is stored in several places.",
    options: ["data integrity", "the rigid data structure", "data redundancy", "the many-to-many relationship"],
    answer: 2,
    point: "专业英语：数据冗余",
    explanation: "同一份数据在多个地方重复存储（stored in several places）= 【数据冗余（data redundancy）】！"
  },
  {
    id: "en-18",
    category: "专业英语",
    source: "2019年11月真题 #73",
    beginner: true,
    question: "[2019英语真题-数据库设计] A(n) ( 73 ) is a model that shows the logical relationships and interaction among system entities.",
    options: ["entity relationship diagram", "data dictionary", "database schema", "physical database model"],
    answer: 0,
    point: "专业英语：实体联系图 E-R图",
    explanation: "展示系统实体（entities）之间逻辑关系（relationships）的模型 = 【实体联系图（entity relationship diagram）】！"
  },
  {
    id: "en-19",
    category: "专业英语",
    source: "2019年11月真题 #74",
    beginner: true,
    question: "[2019英语真题-数据库设计] ( 74 ) is the process of creating table designs by assigning specific fields or attributes to each table in the database.",
    options: ["Normalization", "Replication", "Partitioning", "Optimization"],
    answer: 0,
    point: "专业英语：规范化 Normalization",
    explanation: "下文紧接着提到了 The three normal forms（三大范式），把属性合理分配到各张表的过程正是【规范化（Normalization）】！"
  },
  {
    id: "en-20",
    category: "专业英语",
    source: "2019年11月真题 #75",
    beginner: true,
    question: "[2019英语真题-数据库设计] The three normal forms constitute a progression in which ( 75 ) represents the best design. Most business-related databases must be designed in that form.",
    options: ["standard notation form", "first normal form", "second normal form", "third normal form"],
    answer: 3,
    point: "专业英语：第三范式 3NF",
    explanation: "1NF → 2NF → 3NF 递进，在三大范式中代表最佳商业数据库设计标准的是【第三范式（third normal form）】。"
  },
  {
    id: "en-21",
    category: "专业英语",
    source: "2018年11月真题 #71",
    beginner: true,
    question: "[2018英语真题-数据存储] There are several types of files. ( 71 ) store core information that is important to the business and application, such as order information or customer mailing information.",
    options: ["Master files", "Look-up files", "Transaction files", "History files"],
    answer: 0,
    point: "专业英语：主文件 Master files",
    explanation: "存储企业核心业务数据（core information，如客户/订单核心档案）的文件叫【主文件（Master files）】。"
  },
  {
    id: "en-22",
    category: "专业英语",
    source: "2018年11月真题 #72",
    beginner: true,
    question: "[2018英语真题-数据存储] ( 72 ) contain static values, such as a list of valid codes or the names of cities. Typically, the list is used for validation.",
    options: ["Master files", "Look-up files", "Audit files", "History files"],
    answer: 1,
    point: "专业英语：查找表文件 Look-up files",
    explanation: "存放城市名、有效编码列表等静态字典值供校验查询的文件叫【查找文件（Look-up files）】。"
  },
  {
    id: "en-23",
    category: "专业英语",
    source: "2018年11月真题 #73",
    beginner: true,
    question: "[2018英语真题-数据存储] ( 73 ) is given to those databases which are based on older, sometimes outdated technology that is seldom used to develop new applications.",
    options: ["Legacy database", "Backup database", "Multidimensional database", "Workgroup database"],
    answer: 0,
    point: "专业英语：遗留数据库 Legacy database",
    explanation: "看到 older, outdated technology（老旧过时技术）秒选 Legacy（遗留系统/遗留数据库）！"
  },
  {
    id: "en-24",
    category: "专业英语",
    source: "2018年11月真题 #74",
    beginner: false,
    question: "[2018英语真题-数据存储] ( 74 ) are collections of records that are related to each other through pointers (支持多对多网状指针关联).",
    options: ["Hierarchical database", "Workgroup database", "Linked table database", "Network databases"],
    answer: 3,
    point: "专业英语：网状数据库",
    explanation: "2018年真题：通过指针（pointers）将记录相互关联的数据模型，区别于层次模型（树），标准答案为【网状数据库（Network databases）】。"
  },
  {
    id: "en-25",
    category: "专业英语",
    source: "2018年11月真题 #75",
    beginner: true,
    question: "[2018英语真题-数据存储] In relational database, ( 75 ) can be used in ensuring that values linking the tables together through the primary and foreign keys are valid and correctly synchronized.",
    options: ["identifying relationships", "normalization", "Referential integrity", "store procedure"],
    answer: 2,
    point: "专业英语：参照完整性",
    explanation: "送分术语题！通过主键和外键（primary and foreign keys）保证表间引用有效一致的约束叫【参照完整性（Referential integrity）】！"
  }
];
