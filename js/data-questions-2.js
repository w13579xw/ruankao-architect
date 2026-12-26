// 题库第二部分：数据库、操作系统、计组、网络、安全与可靠性、信息系统、知识产权与运筹学、专业英语（共50题）
window.QUESTIONS_PART2 = [
  // ================= 数据库系统（10题） =================
  {
    id: "db-01",
    category: "数据库系统",
    source: "2022年11月真题 #5",
    beginner: true,
    question: "采用三级模式结构的数据库系统中，如果对一个表创建聚簇索引，那么改变的是数据库的（ ）。",
    options: ["外模式", "模式（概念模式）", "内模式", "用户模式"],
    answer: 2,
    point: "数据库三级模式",
    explanation: "内模式管数据的【物理存储方式】，包括存储路径、索引、压缩加密等。所以创建索引改变的是内模式，并且由于概念/内模式映像保证了物理独立性，表结构和程序无需修改。"
  },
  {
    id: "db-02",
    category: "数据库系统",
    source: "2022年11月真题 #6",
    beginner: true,
    question: "假设系统中有正在运行的事务，若要转储（备份）全部数据库，则应采用（ ）方式。",
    options: ["静态全局转储", "动态增量转储", "静态增量转储", "动态全局转储"],
    answer: 3,
    point: "数据库备份类型",
    explanation: "允许事务并发运行不停机备份 = 【动态】；备份全部数据库 = 【全局】；合起来就是【动态全局转储】。"
  },
  {
    id: "db-03",
    category: "数据库系统",
    source: "经典100题 #5",
    beginner: false,
    question: "给定关系模式 R(U,F)，属性集 U={A1,A2,A3,A4,A5,A6}，函数依赖集 F={A1→A2, A1→A3, A3→A4, A1A5→A6}。关系模式 R 的候选码为（ ），由于存在非主属性对码的部分函数依赖，所以 R 最高属于（ ）。",
    options: ["A1A3；2NF", "A1A4；3NF", "A1A5；1NF", "A1A6；BCNF"],
    answer: 2,
    point: "候选码求解与范式判定",
    explanation: "技巧：在 F 的箭头右边从未出现过的属性（A1 和 A5）一定属于候选码！验证 (A1A5)+ 可推出所有属性，故候选码为 A1A5。因为 A1→A2 是部分依赖（只依赖候选码一部分），不满足 2NF，所以最高属于 1NF。"
  },
  {
    id: "db-04",
    category: "数据库系统",
    source: "2022年11月真题 #7",
    beginner: false,
    question: "在函数依赖的 Armstrong 公理系统中，分解规则是指（ ）为 F 所蕴涵。",
    options: [
      "若 X→Y，Y→Z，则 X→Y",
      "若 Y⊆X⊆U，则 X→Y",
      "若 X→Y，Z⊆Y，则 X→Z",
      "若 X→Y，Y→Z，则 X→YZ"
    ],
    answer: 2,
    point: "Armstrong 公理分解规则",
    explanation: "分解规则很直观：如果 X 能决定整个 Y（比如学号→{姓名,年龄}），且 Z 是 Y 的子集（如姓名），那么 X 一定能单独决定 Z（学号→姓名）。"
  },
  {
    id: "db-05",
    category: "数据库系统",
    source: "经典100题 #6",
    beginner: true,
    question: "分布式数据库两阶段提交协议（2PC）中的两个阶段是指（ ）。",
    options: [
      "加锁阶段、解锁阶段",
      "获取阶段、运行阶段",
      "表决阶段、执行阶段",
      "扩展阶段、收缩阶段"
    ],
    answer: 2,
    point: "两阶段提交 2PC vs 两段锁 2PL",
    explanation: "易混辨析！两阶段提交协议（2PC，保证分布式事务一致性）分为【表决阶段（准备）】和【执行阶段（提交/回滚）】；而加锁/解锁（扩展/收缩）是两段锁协议（2PL）。"
  },
  {
    id: "db-06",
    category: "数据库系统",
    source: "经典100题 #40",
    beginner: true,
    question: "数据仓库中，数据（ ）是指数据一旦进入数据仓库后，将被长期保留并定期加载和刷新，可以进行各种查询操作，但很少对数据进行修改和删除操作。",
    options: ["面向主题", "集成性", "相对稳定性", "反映历史变化"],
    answer: 2,
    point: "数据仓库四大特征",
    explanation: "数据仓库用于历史分析（OLAP），只查不改、只增不删的特性叫做【相对稳定性（非易失性）】。"
  },
  {
    id: "db-07",
    category: "数据库系统",
    source: "经典100题 #77",
    beginner: true,
    question: "数据库的安全机制中，通过提供（ ）供第三方开发人员调用进行数据更新，从而保证数据库的关系模式（表结构）不被第三方所获取。",
    options: ["索引", "视图", "存储过程", "触发器"],
    answer: 2,
    point: "数据库安全与存储过程",
    explanation: "视图主要用于查询权限隔离；若要让第三方执行【数据更新】又不想暴露底层表结构，应将更新逻辑封装成【存储过程】供其调用。"
  },
  {
    id: "db-08",
    category: "数据库系统",
    source: "经典100题 #79",
    beginner: true,
    question: "分布式数据库系统除了包含集中式数据库系统的模式结构之外，还增加了几个模式级别，其中（ ）定义分布式数据库中数据的整体逻辑结构，使得数据使用方便，如同没有分布一样。",
    options: ["分片模式", "全局外模式", "分布模式", "全局概念模式"],
    answer: 3,
    point: "分布式数据库模式结构",
    explanation: "看到“整体逻辑结构”→ 对应概念模式；分布式环境下的整体逻辑结构就是【全局概念模式】。"
  },
  {
    id: "db-09",
    category: "数据库系统",
    source: "2022年11月真题 #8",
    beginner: false,
    question: "给定关系 R(A,B,C,D) 和 S(A,C,E,F)，以下（ ）与关系代数表达式 σ_{R.B>S.E}(R⋈S) 等价。",
    options: [
      "σ_{2>7}(R×S)",
      "π_{1,2,3,4,7,8}(σ_{1=5 ∧ 2>7 ∧ 3=6}(R×S))",
      "σ_{2>'7'}(R×S)",
      "π_{1,2,3,4,7,8}(σ_{1=5 ∧ 2>'7' ∧ 3=6}(R×S))"
    ],
    answer: 1,
    point: "自然连接转笛卡尔积",
    explanation: "R×S 共有 8 列：(1:R.A, 2:R.B, 3:R.C, 4:R.D, 5:S.A, 6:S.C, 7:S.E, 8:S.F)。自然连接要求同名属性相等（1=5 且 3=6）并去掉重复列（投影 1,2,3,4,7,8），加上 R.B>S.E 即 2>7（数字无引号），故选 B。"
  },
  {
    id: "db-10",
    category: "数据库系统",
    source: "经典100题 #78",
    beginner: false,
    question: "给出关系 R(U,F)，U={A,B,C,D,E}，F={A→BC, B→D, D→E}。将 R 分解为 R1(A,B,C) 和 R2(B,D,E)，则该分解（ ）。",
    options: [
      "无损连接并保持函数依赖",
      "无损连接但不保持函数依赖",
      "有损连接并保持函数依赖",
      "有损连接但不保持函数依赖"
    ],
    answer: 0,
    point: "无损连接与保持函数依赖",
    explanation: "两表分解无损连接的充要条件：公共属性(R1∩R2 = B)能决定 R1 或 R2 之一。由 B→D 和 D→E 知 B→DE，即 B 能决定 R2，故无损连接；且 F 中所有依赖都完整保留在 R1、R2 中，故保持函数依赖！"
  },

  // ================= 操作系统（6题） =================
  {
    id: "os-01",
    category: "操作系统",
    source: "经典100题 #38",
    beginner: true,
    question: "某文件系统采用多级索引结构，若磁盘块的大小为 4KB，每个块号需占 4 字节，那么采用二级索引结构时的文件最大长度可占用（ ）个物理块。",
    options: ["1024", "1024×1024", "2048×2048", "4096×4096"],
    answer: 1,
    point: "多级索引物理块计算",
    explanation: "送分计算题！每个索引块能存的块号数 = 4KB ÷ 4B = 4096 ÷ 4 = 1024 个。一级索引指向 1024 块，二级索引指向 1024 × 1024 个物理块！"
  },
  {
    id: "os-02",
    category: "操作系统",
    source: "2022年11月真题 #3",
    beginner: true,
    question: "若系统正在将（ ）文件修改的结果写回磁盘时系统发生掉电，则对系统影响相对较大。",
    options: ["系统目录", "空闲块", "用户程序", "用户数据"],
    answer: 0,
    point: "文件系统可靠性",
    explanation: "用户程序或用户数据损坏只影响单个文件；而【系统目录】保存着整个文件系统的目录树和关键索引，回写时掉电可能导致整个分区或操作系统崩溃。"
  },
  {
    id: "os-03",
    category: "操作系统",
    source: "2023公开卷 #1-2",
    beginner: true,
    question: "假设系统采用段式存储管理，某进程段表中 0 段基址 1100/段长 500，2 段基址 5000/段长 200。逻辑地址 (0, 790) 和 (2, 388) 无法转换为物理地址，其原因是（ ）。",
    options: [
      "段内地址超过段长（地址越界，如数组下标未检查越界）",
      "除零错误",
      "内存段分配失败",
      "页面不在内存中（缺页中断）"
    ],
    answer: 0,
    point: "段式存储地址转换",
    explanation: "段式逻辑地址 (段号, 段内地址) 转换规则：必须满足【段内地址 < 段长】！0 段长 500 < 790，2 段长 200 < 388，均发生地址越界。"
  },
  {
    id: "os-04",
    category: "操作系统",
    source: "2022年11月真题 #9",
    beginner: true,
    question: "以下关于鸿蒙操作系统（HarmonyOS）的叙述中，不正确的是（ ）。",
    options: [
      "整体架构采用分层设计：内核层、系统服务层、框架层和应用层",
      "鸿蒙操作系统内核层采用宏内核设计，拥有更强的安全特性和低时延特点",
      "采用分布式设计理念，实现分布式软总线、虚拟化、数据管理和任务调度",
      "分布式终端上保证“正确的人，通过正确的设备，正确地使用数据”"
    ],
    answer: 1,
    point: "微内核 vs 宏内核",
    explanation: "HarmonyOS 是基于【微内核】的全场景分布式操作系统，微内核体积小、隔离性好、安全性更高。B 说成“宏内核”是错误的。"
  },
  {
    id: "os-05",
    category: "操作系统",
    source: "经典100题 #3",
    beginner: true,
    question: "以下关于 RTOS（实时操作系统）的叙述中，不正确的是（ ）。",
    options: [
      "RTOS 不能针对硬件变化进行结构与功能上的配置及裁剪",
      "RTOS 可以根据应用环境的要求对内核进行裁剪和重配",
      "RTOS 的首要任务是调度一切可利用的资源来完成实时控制任务",
      "RTOS 实质上就是一个计算机资源管理程序，需要及时响应实时事件和中断"
    ],
    answer: 0,
    point: "嵌入式实时操作系统 RTOS",
    explanation: "A 和 B 互相矛盾，答案必在其中！嵌入式设备硬件千差万别，RTOS 最大的特点之一就是【可裁剪、可配置】，所以 A 错误。"
  },
  {
    id: "os-06",
    category: "操作系统",
    source: "经典100题 #81",
    beginner: false,
    question: "某嵌入式实时操作系统采用某种调度算法，当某任务执行接近自己的截止期（deadline）时，调度算法将该任务优先级调整到系统最高优先级以获取 CPU。此类调度算法是（ ）。",
    options: [
      "优先级调度算法",
      "抢占式优先级调度算法",
      "最晚截止期调度算法",
      "最早截止期调度算法"
    ],
    answer: 2,
    point: "实时调度算法",
    explanation: "注意审题：当任务快到达自己必须完成的最后期限时才提权到最高，在软考历年真题中该题标准答案为【最晚截止期调度算法】。"
  },

  // ================= 计算机组成与体系结构（6题） =================
  {
    id: "archhw-01",
    category: "计算机组成与体系结构",
    source: "经典100题 #1",
    beginner: true,
    question: "DMA（直接存储器访问）工作方式是在（ ）之间建立起直接的数据通路。",
    options: ["CPU 与外设", "CPU 与主存", "主存与外设", "外设与外设"],
    answer: 2,
    point: "DMA 传输机制",
    explanation: "DMA 的目的就是解放 CPU！让【主存与外设】之间直接成块搬运数据，不需要 CPU 一字节一字节地去搬。"
  },
  {
    id: "archhw-02",
    category: "计算机组成与体系结构",
    source: "经典100题 #2",
    beginner: true,
    question: "RISC（精简指令系统计算机）的特点不包括：（ ）。",
    options: [
      "指令长度固定，指令种类尽量少",
      "寻址方式尽量丰富，指令功能尽可能强",
      "增加寄存器数目，以减少访存次数",
      "用硬布线电路实现指令解码，以尽快完成指令译码"
    ],
    answer: 1,
    point: "RISC vs CISC",
    explanation: "“寻址方式丰富、指令功能强”是 CISC（复杂指令集）的特点。RISC 追求“简单、定长、多寄存器、硬布线、利于流水线”。"
  },
  {
    id: "archhw-03",
    category: "计算机组成与体系结构",
    source: "经典100题 #41",
    beginner: true,
    question: "目前处理器市场中存在 CPU 和 DSP（数字信号处理器）两种类型处理器，DSP 通常采用（ ）。",
    options: ["冯·诺伊曼结构", "哈佛结构", "FPGA 结构", "与 GPU 相同结构"],
    answer: 1,
    point: "哈佛结构 vs 冯·诺伊曼结构",
    explanation: "通用 CPU 多用冯·诺伊曼结构（指令和数据合用存储器）；DSP 需要极高速并行吞吐，采用【哈佛结构】（指令存储器和数据存储器物理分离，可同时读取）。"
  },
  {
    id: "archhw-04",
    category: "计算机组成与体系结构",
    source: "经典100题 #44",
    beginner: true,
    question: "CPU 的频率有主频、倍频和外频。某处理器外频是 200MHz，倍频是 13，该款处理器的主频是（ ）。",
    options: ["2.6GHz", "1300MHz", "15.38MHz", "200MHz"],
    answer: 0,
    point: "CPU 主频计算公式",
    explanation: "公式：主频 = 外频 × 倍频 = 200MHz × 13 = 2600MHz = 2.6GHz。"
  },
  {
    id: "archhw-05",
    category: "计算机组成与体系结构",
    source: "经典100题 #85",
    beginner: true,
    question: "通常用户采用评价程序来评价系统的性能，评测准确度最高的评价程序是（ ）。在计算机性能评估中，将用得最频繁的（ ）作为基准测试程序。",
    options: [
      "真实程序；核心程序",
      "核心程序；小型基准程序",
      "小型基准程序；真实程序",
      "核心基准程序；合成基准程序"
    ],
    answer: 0,
    point: "系统性能评估基准程序",
    explanation: "跑用户的【真实程序】测出来的性能当然最准！其次把真实程序里用得最多最频繁的【核心程序】抽出来当基准测试程序（Benchmark）。"
  },
  {
    id: "archhw-06",
    category: "计算机组成与体系结构",
    source: "2022年11月真题 #11",
    beginner: true,
    question: "AI 芯片是当前人工智能技术发展的核心技术，其能力要支持训练和推理。通常，AI 芯片的技术架构包括（ ）等三种。",
    options: [
      "GPU、FPGA、ASIC",
      "CPU、FPGA、DSP",
      "GPU、CPU、ASIC",
      "GPU、FPGA、SOC"
    ],
    answer: 0,
    point: "AI 芯片三大技术架构",
    explanation: "主流 AI 芯片三大架构：GPU（图形处理器，通用并行）、FPGA（现场可编程门阵列，半定制）、ASIC（专用集成电路，如 Google TPU）。"
  },

  // ================= 计算机网络（6题） =================
  {
    id: "net-01",
    category: "计算机网络",
    source: "2022年11月真题 #13",
    beginner: true,
    question: "以下关于 HTTPS 和 HTTP 协议的描述中，不正确的是（ ）。",
    options: [
      "HTTPS 协议使用加密传输",
      "HTTPS 协议默认服务端口号是 443",
      "HTTP 协议默认服务端口是 80",
      "电子支付类网站应使用 HTTP 协议"
    ],
    answer: 3,
    point: "HTTP vs HTTPS 端口与安全",
    explanation: "HTTP 是明文传输（默认80端口），极易被窃听；涉及资金的电子支付类网站必须使用加密的 HTTPS（默认443端口）。"
  },
  {
    id: "net-02",
    category: "计算机网络",
    source: "2022年11月真题 #14-15",
    beginner: true,
    question: "电子邮件客户端通过发起对（ ）服务器的（ ）端口的 TCP 连接来进行邮件发送。",
    options: ["POP3；110", "SMTP；25", "HTTP；80", "IMAP；143"],
    answer: 1,
    point: "常用邮件协议与端口",
    explanation: "必背端口号：SMTP 发邮件 = 25；POP3 收邮件 = 110；IMAP 交互收邮件 = 143；HTTP = 80；HTTPS = 443；Telnet = 23。"
  },
  {
    id: "net-03",
    category: "计算机网络",
    source: "经典100题 #46",
    beginner: true,
    question: "在客户机上运行 nslookup 查询某服务器名称时能解析出 IP 地址，查询 IP 地址时却不能解析出服务器名称，解决这一问题的方法是（ ）。",
    options: [
      "清除 DNS 缓存",
      "刷新 DNS 缓存",
      "为该服务器创建 PTR 记录",
      "重启 DNS 服务"
    ],
    answer: 2,
    point: "DNS 正向解析与反向解析",
    explanation: "域名→IP（正向解析）靠 A 记录；IP→域名（反向解析）靠【PTR（指针）记录】！"
  },
  {
    id: "net-04",
    category: "计算机网络",
    source: "经典100题 #47",
    beginner: true,
    question: "如果发送给 DHCP 客户端的 IP 地址已经被其他客户端使用，客户端会向服务器发送（ ）信息包拒绝接受已经分配的地址信息。",
    options: ["DhcpAck", "DhcpOffer", "DhcpDecline", "DhcpNack"],
    answer: 2,
    point: "DHCP 报文类型",
    explanation: "看英文词意就能秒选：Decline = 拒绝！客户端检测到 IP 冲突后发 DhcpDecline 拒绝使用该地址。"
  },
  {
    id: "net-05",
    category: "计算机网络",
    source: "2022年11月真题 #64",
    beginner: true,
    question: "5G 网络采用（ ）可将 5G 网络分割成多张虚拟网络，每个虚拟网络的接入、传输和核心网是逻辑独立的，任何一个虚拟网络发生故障都不会影响到其它虚拟网络。",
    options: ["网络切片技术", "边缘计算技术", "网络隔离技术", "软件定义网络技术"],
    answer: 0,
    point: "5G 网络切片技术",
    explanation: "把一张物理 5G 网切分成多张逻辑独立、互不干扰的虚拟专网，叫做【5G 网络切片技术】。"
  },
  {
    id: "net-06",
    category: "计算机网络",
    source: "经典100题 #88",
    beginner: true,
    question: "以下关于层次化网络设计原则的叙述中，错误的是（ ）。",
    options: [
      "一般将网络划分为核心层、汇聚层、接入层三个层次",
      "应当首先设计核心层，再根据必要的分析完成其他层次设计",
      "为了保证网络的层次性，不能在设计中随意加入额外连接",
      "除去接入层，其他层次应尽量采用模块化方式，模块间边界应非常清晰"
    ],
    answer: 1,
    point: "层次化网络设计顺序",
    explanation: "网络设计应自底向上！必须先从用户终端所在的【接入层】开始调研流量和端口需求，再往上设计汇聚层和核心层。不能先拍脑袋设计核心层。"
  },

  // ================= 信息安全与可靠性（6题） =================
  {
    id: "sec-01",
    category: "信息安全",
    source: "经典100题 #72",
    beginner: true,
    question: "数字签名首先需要生成消息摘要，然后发送方用自己的私钥对报文摘要进行加密，接收方用发送方的公钥验证真伪。生成消息摘要的目的是（ ），对摘要进行加密的目的是（ ）。",
    options: [
      "防止窃听；防止篡改",
      "防止抵赖；防止重放",
      "防止篡改；防止抵赖",
      "防止重放；防止窃听"
    ],
    answer: 2,
    point: "数字签名核心原理",
    explanation: "必背送分题！消息摘要（Hash）只要报文改了一个字就会变，所以【防止篡改】；只有发送方拥有自己的私钥，用私钥加密后发送方赖不掉，所以【防止抵赖】！"
  },
  {
    id: "sec-02",
    category: "信息安全",
    source: "经典100题 #7",
    beginner: true,
    question: "下面可提供安全电子邮件服务的是（ ）。",
    options: ["RSA", "SSL", "SET", "S/MIME"],
    answer: 3,
    point: "常见网络安全协议用途",
    explanation: "记住四大协议用途：S/MIME 与 PGP → 安全电子邮件；SSL/TLS → 安全 Web (HTTPS)；SET → 安全电子交易(信用卡支付)；RSA → 非对称加密算法。"
  },
  {
    id: "sec-03",
    category: "信息安全",
    source: "2022年11月真题 #61-62",
    beginner: true,
    question: "在进行软件系统安全性分析时，（ ）保证信息不泄露给未授权的用户、实体或过程；完整性保证信息不被非法修改；（ ）保证对信息的传播及内容具有控制的能力。",
    options: [
      "完整性；安全审计",
      "不可否认性；加密性",
      "可控性；完整性",
      "机密性；可控性"
    ],
    answer: 3,
    point: "信息安全五要素",
    explanation: "信息安全 5 要素：机密性（不泄露）、完整性（防篡改）、可用性（能正常访问）、可控性（控制传播和内容）、可审查性（事后追责审计）。"
  },
  {
    id: "sec-04",
    category: "信息安全",
    source: "2022年11月真题 #65",
    beginner: true,
    question: "以下 Wi-Fi 认证方式中，（ ）使用了 AES 加密算法，安全性更高。",
    options: ["开放式", "WPA", "WPA2", "WEP"],
    answer: 2,
    point: "无线网络安全加密",
    explanation: "WEP（早被淘汰）和 WPA 使用 RC4 加密；WPA2 升级采用更安全的【AES】加密算法。"
  },
  {
    id: "sec-05",
    category: "信息安全",
    source: "2022年11月真题 #16-17",
    beginner: true,
    question: "系统（ ）是指在规定的时间内和规定条件下能有效地实现规定功能的能力。其中，（ ）是系统在规定工作时间内无故障的概率。",
    options: [
      "可靠性；可靠度",
      "可用性；失效率",
      "可理解性；平均失效等待时间",
      "可测试性；平均失效间隔时间"
    ],
    answer: 0,
    point: "可靠性与可靠度",
    explanation: "规定时间内、规定条件下完成规定功能的能力 = 【可靠性】；不发生失效的概率 = 【可靠度】。"
  },
  {
    id: "sec-06",
    category: "信息安全",
    source: "2022年11月真题 #60",
    beginner: true,
    question: "平均失效等待时间（MTTF）和平均失效间隔时间（MTBF）是系统可靠性分析的重要指标，在失效率为常数且修复时间（MTTR）很短的情况下，（ ）。",
    options: [
      "MTTF 远远小于 MTBF",
      "MTTF 和 MTBF 无法计算",
      "MTTF 远远大于 MTBF",
      "MTTF 和 MTBF 几乎相等"
    ],
    answer: 3,
    point: "MTTF、MTTR 与 MTBF 关系",
    explanation: "核心公式：MTBF = MTTF + MTTR。当修复时间 MTTR 非常短趋近于 0 时，MTTF 和 MTBF 几乎相等！"
  },

  // ================= 信息系统与新技术（6题） =================
  {
    id: "is-01",
    category: "信息系统与新技术",
    source: "2022年11月真题 #1",
    beginner: true,
    question: "云计算服务体系结构中，SaaS、PaaS、IaaS 分别对应于（ ）。",
    options: [
      "应用层、基础设施层、平台层",
      "应用层、平台层、基础设施层",
      "平台层、应用层、基础设施层",
      "平台层、基础设施层、应用层"
    ],
    answer: 1,
    point: "云计算三层服务模型",
    explanation: "SaaS (Software) = 应用/软件层；PaaS (Platform) = 平台层；IaaS (Infrastructure) = 基础设施层。"
  },
  {
    id: "is-02",
    category: "信息系统与新技术",
    source: "经典100题 #11",
    beginner: true,
    question: "用于管理信息系统规划的方法有很多，其中（ ）将整个过程看成是一个“信息集合”并将组织战略目标转为信息系统战略目标；（ ）通过自上而下识别目标、过程和数据，再自下而上设计信息系统。",
    options: [
      "关键成功因素法；企业信息分析与集成法",
      "战略目标集转化法；企业系统规划法",
      "征费法；投资回收法",
      "零线预算法；阶石法"
    ],
    answer: 1,
    point: "信息系统战略规划三法",
    explanation: "看关键词秒杀：“信息集合”+转化战略目标 = SST（战略目标集转化法）；“自上而下识别，自下而上设计” = BSP（企业系统规划法）。"
  },
  {
    id: "is-03",
    category: "信息系统与新技术",
    source: "经典100题 #86",
    beginner: true,
    question: "信息系统规划方法中，关键成功因素法（CSF）通过对关键成功因素的识别，找出实现目标所需要的关键信息集合，从而确定系统开发的（ ）。",
    options: ["系统边界", "功能指标", "优先次序", "性能指标"],
    answer: 2,
    point: "关键成功因素法 CSF",
    explanation: "CSF 的核心价值就是抓住最关键的成功因素，从而确定哪些系统模块最紧急、最应该先开发（即确定开发【优先次序】）。"
  },
  {
    id: "is-04",
    category: "信息系统与新技术",
    source: "经典100题 #87",
    beginner: false,
    question: "系统应用集成构建统一标准的基础平台，在各个应用系统的接口之间共享数据和功能，基本原则是保证应用程序的（ ）。系统应用集成提供 4 个层次服务，最上层服务是（ ）服务。",
    options: [
      "独立性；流程控制",
      "相关性；通信",
      "互操作性；信息传递与转化",
      "排他性；应用连接"
    ],
    answer: 0,
    point: "企业应用集成 EAI",
    explanation: "EAI 集成各个异构系统时，不能破坏原有系统的【独立性】；4 层服务从下到上为：通信 → 信息传递与转化 → 应用连接 → 流程控制（最上层）。"
  },
  {
    id: "is-05",
    category: "信息系统与新技术",
    source: "2022年11月真题 #19",
    beginner: true,
    question: "数据管理能力成熟度评估模型（DCMM）是我国首个数据管理领域的国家标准，将组织数据管理能力划分为 8 个能力域，分别为：数据战略、数据治理、数据架构、数据标准、数据质量、数据安全、（ ）。",
    options: [
      "数据应用和数据生存周期",
      "数据应用和数据测试",
      "数据维护和数据生存周期",
      "数据维护和数据测试"
    ],
    answer: 0,
    point: "DCMM 八大能力域",
    explanation: "DCMM 八大能力域：战略、治理、架构、应用、安全、质量、标准、生存周期。排除掉不存在的“数据测试”和“数据维护”，直接选 A。"
  },
  {
    id: "is-06",
    category: "信息系统与新技术",
    source: "经典100题 #49",
    beginner: true,
    question: "霍尔（A.D. Hall）于 1969 年提出了系统工程方法论的基础——霍尔三维结构，它是由时间维、（ ）维、知识维组成的立体结构。",
    options: ["空间", "结构", "组织", "逻辑"],
    answer: 3,
    point: "霍尔三维结构",
    explanation: "必背：霍尔三维结构 = 时间维（7个工作阶段）+ 【逻辑维】（7个思维步骤）+ 知识维（专业知识）。"
  },

  // ================= 知识产权与运筹学（6题） =================
  {
    id: "ip-01",
    category: "知识产权与运筹学",
    source: "2022年11月真题 #67",
    beginner: true,
    question: "以下关于软件著作权产生时间的叙述中，正确的是（ ）。",
    options: [
      "软件著作权产生自软件首次公开发表时",
      "软件著作权产生自开发者有开发意图时",
      "软件著作权产生自软件开发完成之日起",
      "软件著作权产生自软件著作权登记时"
    ],
    answer: 2,
    point: "软件著作权自动产生原则",
    explanation: "送分题！我国实行自动保护原则，软件著作权自【软件开发完成之日起】自动产生，不需要登记也不需要发表。"
  },
  {
    id: "ip-02",
    category: "知识产权与运筹学",
    source: "经典100题 #74",
    beginner: true,
    question: "法人或其他组织的软件著作权受法律保护的期限是（ ）。一旦保护期满，权利将自行终止，成为社会公众可以自由使用的知识。",
    options: ["10 年", "25 年", "50 年", "不确定"],
    answer: 2,
    point: "软件著作权保护期",
    explanation: "法人软件著作权保护期为 50 年（截止于首次发表后第 50 年的 12 月 31 日）；自然人则为终生及死亡后 50 年。选 50 年。"
  },
  {
    id: "ip-03",
    category: "知识产权与运筹学",
    source: "经典100题 #37",
    beginner: true,
    question: "甲、乙软件公司同日就相似财务软件分别申请“用友”和“用有”商标注册，且甲、乙第一次使用商标的时间均为同一天。此情形下，（ ）能获准注册。",
    options: ["“用友”", "“用友”与“用有”都", "“用有”", "由甲、乙协商或抽签结果确定"],
    answer: 3,
    point: "商标同日申请规则",
    explanation: "商标注册优先级：先申请原则 → 同日申请看谁先使用 → 同日使用（或都未使用）则双方协商，协商不成【抽签】决定！"
  },
  {
    id: "ip-04",
    category: "知识产权与运筹学",
    source: "2022年11月真题 #68",
    beginner: true,
    question: "M 公司将其开发的某软件产品注册了商标，为确保公司在市场竞争中占据优势地位，M 公司对员工进行了保密约束，此情形下，该公司不享有（ ）。",
    options: ["软件著作权", "专利权", "商业秘密权", "商标权"],
    answer: 1,
    point: "四大知识产权获取条件",
    explanation: "开发完成自动有著作权；注册了商标就有商标权；签了保密协议就有商业秘密权；唯有【专利权】必须向国家知识产权局公开技术方案并申请审批授权，题干未提及，故不享有。"
  },
  {
    id: "ip-05",
    category: "知识产权与运筹学",
    source: "经典100题 #75",
    beginner: false,
    question: "在如下线性约束条件下：2x+3y<=30；x+2y>=10；x>=y；x>=5；y>=0，目标函数 z = 2x+3y 的极小值为（ ）。",
    options: ["16.5", "17.5", "20", "25"],
    answer: 1,
    point: "线性规划求极值",
    explanation: "解题技巧：求 2x+3y 极小值，找下界约束的交点！当 x=5 时，由 x+2y>=10 得 y>=2.5（同时满足 x>=y 且 y>=0）。代入 x=5, y=2.5 得 2×5 + 3×2.5 = 17.5！"
  },
  {
    id: "ip-06",
    category: "知识产权与运筹学",
    source: "2022年11月真题 #69",
    beginner: false,
    question: "计算机产生的随机数在 (0,1) 区间均匀分布。设初等函数 f(x) 在 (0,1) 内取值也在 (0,1) 内，若大量 M 个随机数对 (r1,r2) 中符合 r2 <= f(r1) 的有 N 个，则 N/M 可近似计算（ ）。",
    options: [
      "求解方程 f(x)=x",
      "求 f(x) 极大值",
      "求 f(x) 极小值",
      "求定积分 ∫(0到1) f(x)dx"
    ],
    answer: 3,
    point: "蒙特卡罗方法",
    explanation: "单位正方形面积为 1，随机撒 M 个点，落在曲线 f(x) 下方的点有 N 个，因此 N/M 近似等于曲线下方阴影面积，即【定积分 ∫(0到1) f(x)dx】。"
  },

  // ================= 专业英语（10题：2021与2022完整真题） =================
  {
    id: "en-01",
    category: "专业英语",
    source: "2022年11月真题 #71",
    beginner: true,
    question: "[2022英语真题-微服务] Micro-service is a software development technology, which advocates dividing a single application into a group of small services. The micro-service ( 71 ) has many important benefits.",
    options: ["architecture", "software", "application", "technology"],
    answer: 0,
    point: "专业英语：微服务架构",
    explanation: "搭配常识：micro-service architecture（微服务架构）。下文也反复出现 this architecture / the micro-service architecture。"
  },
  {
    id: "en-02",
    category: "专业英语",
    source: "2022年11月真题 #72",
    beginner: true,
    question: "[2022英语真题-微服务] The development speed of a single service is much faster, and it is easier to understand and ( 72 ).",
    options: ["develop", "maintain", "utilized", "deploy"],
    answer: 1,
    point: "专业英语：易理解与维护",
    explanation: "前半句已经说了 development speed（开发速度），后半句固定表达“更容易理解和维护” = easier to understand and maintain。"
  },
  {
    id: "en-03",
    category: "专业英语",
    source: "2022年11月真题 #73",
    beginner: true,
    question: "[2022英语真题-微服务] Second, this architecture allows each service to be ( 73 ) independently by a team. Developers are free to choose any appropriate technology.",
    options: ["planned", "developed", "utilized", "deployed"],
    answer: 1,
    point: "专业英语：独立开发",
    explanation: "后一句紧接着说“Developers（开发人员）可以自由选择合适技术”，对应每个服务可以由一个团队独立开发（developed）。"
  },
  {
    id: "en-04",
    category: "专业英语",
    source: "2022年11月真题 #74",
    beginner: true,
    question: "[2022英语真题-微服务] Third, the micro-service architecture mode enables each service to be ( 74 ) independently. Developers never need to coordinate the deployment of local changes to their services.",
    options: ["utilized", "developed", "tested", "deployed"],
    answer: 3,
    point: "专业英语：独立部署",
    explanation: "送分上下文线索！后一句直接出现了 deployment（部署）一词，因此这里填 deployed（独立部署）。"
  },
  {
    id: "en-05",
    category: "专业英语",
    source: "2022年11月真题 #75",
    beginner: true,
    question: "[2022英语真题-微服务] Finally, the micro-service architecture enables each service to ( 75 ) independently.",
    options: ["analyze", "use", "design", "expand"],
    answer: 3,
    point: "专业英语：独立扩展",
    explanation: "微服务的四大经典优势：拆解复杂度、独立开发、独立部署、独立扩展（expand / scale）。"
  },
  {
    id: "en-06",
    category: "专业英语",
    source: "2021年11月真题 #71",
    beginner: true,
    question: "[2021英语真题-C/S架构] The prevailing distributed computing model of the current era is called client/server computing. A ( 71 ) is a solution in which the presentation, application logic, and data layers are distributed between client PCs and servers.",
    options: ["Client/Server system", "Client-side", "Server-side", "Database"],
    answer: 0,
    point: "专业英语：客户端/服务器系统",
    explanation: "前一句刚引出 client/server computing，本句定义分布于客户端与服务器之间的解决方案，即 Client/Server system。"
  },
  {
    id: "en-07",
    category: "专业英语",
    source: "2021年11月真题 #72",
    beginner: true,
    question: "[2021英语真题-C/S架构] A ( 72 ) is a personal computer that does not have to be very powerful in terms of processor speed and memory because it only presents the interface to the user.",
    options: ["Server-side", "Browser", "Fat client", "Thin client"],
    answer: 3,
    point: "专业英语：瘦客户端 Thin client",
    explanation: "只负责展示界面（only presents the interface），不需要很强 CPU 和内存的客户端叫【瘦客户端（Thin client）】！"
  },
  {
    id: "en-08",
    category: "专业英语",
    source: "2021年11月真题 #73",
    beginner: true,
    question: "[2021英语真题-C/S架构] A ( 73 ) is a personal computer or workstation that is typically more powerful in terms of processor speed, memory, and storage capacity.",
    options: ["Cloud platform", "Cluster system", "Fat client", "Thin client"],
    answer: 2,
    point: "专业英语：胖客户端 Fat client",
    explanation: "与上一题瘦客户端对称，需要更强处理速度、内存和存储的客户端叫【胖客户端（Fat client）】。"
  },
  {
    id: "en-09",
    category: "专业英语",
    source: "2021年11月真题 #74",
    beginner: true,
    question: "[2021英语真题-C/S架构] A ( 74 ) hosts one or more shared databases and executes all database commands and services for information systems.",
    options: ["Transaction server", "Database server", "Application server", "Message server"],
    answer: 1,
    point: "专业英语：数据库服务器",
    explanation: "题干直接写了 hosts shared databases and executes database commands，显然是 Database server（数据库服务器）。"
  },
  {
    id: "en-10",
    category: "专业英语",
    source: "2021年11月真题 #75",
    beginner: true,
    question: "[2021英语真题-C/S架构] A(n) ( 75 ) hosts Internet or intranet Web sites, it communicates with clients by returning to them documents and data.",
    options: ["Database server", "Message server", "Web server", "Application server"],
    answer: 2,
    point: "专业英语：Web 服务器",
    explanation: "托管 Internet/intranet 网站（Web sites）的服务器当然是 Web server！"
  }
];
