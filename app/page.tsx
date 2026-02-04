'use client'

import { useEffect, useState, useRef } from 'react'
import Spline from '@splinetool/react-spline'

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // AI聊天状态
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    { role: 'assistant', content: '握手成功，我是slunlitstar（熵翎）的逻辑映射。你想了解什么？' }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // 卡片翻页状态
  const [currentProjectCard, setCurrentProjectCard] = useState(0)
  const [currentVibeCard, setCurrentVibeCard] = useState(0)

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Check if the event target is inside a scrollable container
      const target = e.target as HTMLElement
      const isInsideScrollable = target.closest('.scrollable-content')

      if (isInsideScrollable) {
        // Allow normal scrolling inside scrollable containers
        return
      }

      if (isScrolling) return

      e.preventDefault()

      if (e.deltaY > 0 && currentScreen < 3) {
        // Scroll down
        setIsScrolling(true)
        setCurrentScreen(prev => prev + 1)
        setTimeout(() => setIsScrolling(false), 1000)
      } else if (e.deltaY < 0 && currentScreen > 0) {
        // Scroll up
        setIsScrolling(true)
        setCurrentScreen(prev => prev - 1)
        setTimeout(() => setIsScrolling(false), 1000)
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [currentScreen, isScrolling])

  // 触摸滑动支持
  useEffect(() => {
    let touchStartY = 0
    let touchStartX = 0

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY
      touchStartX = e.touches[0].clientX
    }

    const handleTouchEnd = (e: TouchEvent) => {
      const target = e.target as HTMLElement
      const isInsideScrollable = target.closest('.scrollable-content')

      if (isInsideScrollable || isScrolling) return

      const touchEndY = e.changedTouches[0].clientY
      const touchEndX = e.changedTouches[0].clientX
      const deltaY = touchStartY - touchEndY
      const deltaX = touchStartX - touchEndX

      // 垂直滑动切换屏幕
      if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 50) {
        if (deltaY > 0 && currentScreen < 3) {
          // 向上滑动，下一屏
          setIsScrolling(true)
          setCurrentScreen(prev => prev + 1)
          setTimeout(() => setIsScrolling(false), 1000)
        } else if (deltaY < 0 && currentScreen > 0) {
          // 向下滑动，上一屏
          setIsScrolling(true)
          setCurrentScreen(prev => prev - 1)
          setTimeout(() => setIsScrolling(false), 1000)
        }
      }
    }

    window.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchend', handleTouchEnd)

    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [currentScreen, isScrolling])

  const goToNextScreen = () => {
    if (!isScrolling && currentScreen < 3) {
      setIsScrolling(true)
      setCurrentScreen(prev => prev + 1)
      setTimeout(() => setIsScrolling(false), 1000)
    }
  }

  // 发送消息到AI
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage = inputValue.trim()
    setInputValue('')

    // 添加用户消息
    const newMessages = [...messages, { role: 'user', content: userMessage }]
    setMessages(newMessages)
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: newMessages.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        })
      })

      if (!response.ok) {
        throw new Error('API调用失败')
      }

      const data = await response.json()

      // 添加AI回复
      setMessages([...newMessages, { role: 'assistant', content: data.message }])

      // 滚动到底部
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
        }
      }, 100)
    } catch (error) {
      console.error('发送消息失败:', error)
      setMessages([...newMessages, {
        role: 'assistant',
        content: '抱歉，连接出现了问题。请稍后再试。'
      }])
    } finally {
      setIsLoading(false)
    }
  }

  // 处理回车发送
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const projects = [
    {
      id: '01',
      title: 'ZeroVault | 零知识安全凭据库',
      icon: '🔒',
      pain: 'API Key 和复杂密码散落在备忘录里，既不专业更不安全，且在电脑和手机间切换找密码极度耗费时间',
      mvp: '基于 Next.js + Vercel，利用 Web Crypto API 在浏览器本地完成 AES-GCM 256 位加解密。主密码永不上云，实现秒级、安全的加密存取',
      link: 'https://xcnr2u0hiu9m.feishu.cn/wiki/CV0gw2waUi3xShkk1KlcBFAxn4f?from=from_copylink'
    },
    {
      id: '02',
      title: 'Dream Auditor | 潜意识审计员',
      icon: '🧠',
      pain: '梦境碎片模糊难解，缺乏科学的心理分析工具将潜意识信号转化为可执行的现实改善方案',
      mvp: '融合弗洛伊德心理分析与现代神经科学，通过 AI 实现关键词提取、情绪画像及隐喻解析，提供具体行动建议',
      link: 'https://dreamauditor.slunlitstar.xyz/'
    },
    {
      id: '03',
      title: 'PPT-Organizer | 自动化归档脚本',
      icon: '📂',
      pain: '同学提交的 PPT 命名五花八门，手动下载、重命名、新建文件夹并拖拽归类的流程对于 10+ 个小组而言极其枯燥低效',
      mvp: '利用正则表达式模糊匹配组号，通过封装的 .bat 批处理脚本一键扫描目录并实现物理归类，将 30 分钟的人工劳动缩短至 1 秒',
      link: 'https://xcnr2u0hiu9m.feishu.cn/wiki/Stgfw1NduinA9lktUjfcbBOdn6O?from=from_copylink'
    },
    {
      id: '04',
      title: '熵翎的个人空间 | 多维身份门户',
      icon: '🌿',
      pain: '传统静态网页无法展现个人多维身份与技术深度，缺乏视觉冲击力和交互体验',
      mvp: '利用 Claude Code 实现从 PRD 需求对齐到代码生成的全流程，主打"绿色系极光/海浪"的动态高级感视觉，追求极致的响应式交互体验',
      link: 'https://ai-git-main-slunlitstars-projects.vercel.app/'
    },
    {
      id: '05',
      title: 'AI Daily | AI 资讯自动化看板',
      icon: '⚡',
      pain: '身为信息安全小白，每天被海量 AI 和安全资讯淹没，缺乏有效筛选手段，导致获取情报的路径过长',
      mvp: '建立自动化的"信息滤网"，精准抓取 HuggingFace、arXiv 和 Reddit 核心源头，利用 AI 实现语义聚类与精炼摘要生成',
      link: 'https://ai-daily-virid.vercel.app/'
    }
  ]

  const vibeCards = [
    {
      title: '编程范式的转变：意图驱动',
      icon: '💻',
      color: 'orange',
      content: [
        {
          subtitle: '需求前置，逻辑先行',
          text: '我学到了 PRD才是项目的灵魂，而非具体的括号或语法。通过快速构建 Demo 预判潜在问题，这种先看清路再起跑的逻辑让开发效率有了质的飞跃。'
        },
        {
          subtitle: '掌握 AI 协作的边界',
          text: '我意识到 AI 并非全能黑盒，它需要精准的"原料"——无论是 Spline 的导出链接还是底层的 AES-GCM 加密逻辑。我学会了将复杂任务拆解，只让 AI 完成它最擅长的部分。'
        }
      ]
    },
    {
      title: '技术突破与痛点解决',
      icon: '🛠️',
      color: 'blue',
      content: [
        {
          subtitle: '攻克部署和连接',
          text: '在实践中解决了两次Vercel 部署中不同的 404 路径错误和部署记录丢失的问题；处理了 Edge Function 不存在的问题。我跑通了从本地开发到 GitHub 版本管理，再到公网环境（包括个人域名连接）的完整 CI/CD 流程。'
        },
        {
          subtitle: '项目可行性深度验证',
          text: '与 Gemini 及 Claude Code 深度探讨了 "CTF Mentor" 项目的技术路径，是否能调用 Claude API。并且即刻进行解题试验，验证了 AI 引导用户寻找 Flag 的逻辑是否可行，而不仅仅是纸上谈兵。'
        },
        {
          subtitle: '效率革命，真实痛点消杀',
          text: '编写 Regex（正则表达式）脚本，将原本需要耗费半小时的手动 PPT 归档与重命名工作缩短至 1 秒，实现了技术对日常低效劳动的精准降维打击。'
        },
        {
          subtitle: '3D 沉浸式工程实现',
          text: '实现了 Spline 3D 模型与 Next.js 的深度融合。通过技术手段解决了 3D 资源的加载与透明背景适配，确保在全屏滚动中依然能保持丝滑的性能表现。'
        },
        {
          subtitle: '工具链深度集成',
          text: '熟练掌握了 Supabase（后端存储）、Posthog（用户行为监控）及 GitHub 的版本管理协同，初步构建起了一个成熟产品的技术栈。'
        }
      ]
    },
    {
      title: '认知收获：关于产品与自我',
      icon: '🧠',
      color: 'purple',
      content: [
        {
          subtitle: 'MVP 的减法美学',
          text: '我深刻理解了"先跑通再优化"的最小可行性产品价值。与其在页面上堆砌功能，不如通过"全屏吸附滚动"将内容分幕展示，用层次感代替杂乱感。'
        },
        {
          subtitle: '感性审美的理性量化',
          text: '我学会了将抽象的"高级感"拆解为可执行的参数：如 "量子余晖" 的配色方案、跟随鼠标的 3D 机器人交互细节等，实现了审美的工程化落地。'
        }
      ]
    },
    {
      title: '下一步计划',
      icon: '📈',
      color: 'green',
      content: [
        {
          subtitle: '',
          text: '✓ 持续迭代：完善现有 MVP 项目的交互细节\n✓ 版本管理：在 GitHub 上保持规范的代码提交记录\n✓ 产品演进：基于反馈进行产品功能的精准迭代\n\n💡 不只是升级工具，更是持续更新自己认知的\'底层协议\'。\n尽管繁荣，莫问前程。'
        }
      ]
    }
  ]

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {/* Noise Texture Overlay */}
      <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.015]"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
             backgroundRepeat: 'repeat',
           }}
      />

      {/* Screen Container */}
      <div
        className="relative h-full transition-transform duration-1000 ease-in-out"
        style={{ transform: `translateY(-${currentScreen * 100}vh)` }}
      >
        {/* Screen 1: Particle Homepage */}
        <section className="relative h-screen w-screen flex items-center justify-center">
          <div className="absolute inset-0 bg-black">
            <Spline
              scene="https://prod.spline.design/uqWdVEXpN8eGwm7X/scene.splinecode"
              className="w-full h-full"
            />
          </div>

          <div className="relative z-10 text-center px-4">
            <h1 className="text-4xl md:text-7xl font-bold text-white tracking-wider"
                style={{
                  textShadow: '0 0 40px rgba(255,255,255,0.8), 0 0 80px rgba(255,255,255,0.4)',
                  fontFamily: 'system-ui, -apple-system, sans-serif'
                }}>
              Hi, I'm slunlitstar
            </h1>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 animate-bounce z-20 cursor-pointer hover:text-white/80 transition-colors"
               onClick={goToNextScreen}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Screen 2: Geometric Territory */}
        <section className="relative h-screen w-screen bg-black overflow-hidden">
          <div className="absolute inset-0">
            <Spline
              scene="https://prod.spline.design/gofSZoDJvKfzYZng/scene.splinecode"
              className="w-full h-full"
            />
          </div>

          {/* Glow Effect for 3D Model */}
          <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl" />

          <div className="relative z-10 h-full flex items-center px-6 md:px-20">
            <div className="w-full md:w-1/2 space-y-6">
              <h2 className="text-3xl md:text-6xl font-bold text-orange-500 mb-8 md:mb-12"
                  style={{
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                    textShadow: '0 0 30px rgba(255,100,50,0.6)'
                  }}>
                PROJECT SHOWCASE
              </h2>

              {/* 项目卡片 */}
              <div className="relative">
                <div className="bg-black/40 backdrop-blur-md border border-orange-500/30 rounded-lg p-4 md:p-8 min-h-[350px] md:min-h-[400px]"
                     style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  <div className="flex items-start gap-3 md:gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-orange-500 text-lg md:text-xl font-bold">[{projects[currentProjectCard].id}]</span>
                      <span className="text-2xl md:text-4xl">{projects[currentProjectCard].icon}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base md:text-xl font-bold text-white mb-3 md:mb-4 leading-tight">
                        {projects[currentProjectCard].title}
                      </h3>
                      <div className="space-y-3 md:space-y-4">
                        <div className="bg-red-900/20 rounded-md p-3 md:p-4 border-l-2 border-red-500">
                          <span className="text-red-400 text-xs font-bold uppercase tracking-wider">痛点场景</span>
                          <p className="text-gray-300 text-xs md:text-sm mt-2 leading-relaxed">
                            {projects[currentProjectCard].pain}
                          </p>
                        </div>
                        <div className="bg-orange-900/20 rounded-md p-3 md:p-4 border-l-2 border-orange-500">
                          <span className="text-orange-400 text-xs font-bold uppercase tracking-wider">MVP 思路</span>
                          <p className="text-gray-200 text-xs md:text-sm mt-2 leading-relaxed">
                            {projects[currentProjectCard].mvp}
                          </p>
                        </div>
                      </div>
                      <a
                        href={projects[currentProjectCard].link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-3 md:mt-4 text-orange-500 text-xs md:text-sm hover:text-orange-400 transition-colors font-medium">
                        查看项目 →
                      </a>
                    </div>
                  </div>
                </div>

                {/* 左右箭头 - 移动端显示在卡片内 */}
                {currentProjectCard > 0 && (
                  <button
                    onClick={() => setCurrentProjectCard(prev => prev - 1)}
                    className="absolute left-2 md:left-0 top-1/2 -translate-y-1/2 md:-translate-x-16 text-orange-500/70 hover:text-orange-500 transition-colors bg-black/50 md:bg-transparent rounded-full p-2 md:p-0">
                    <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
                {currentProjectCard < projects.length - 1 && (
                  <button
                    onClick={() => setCurrentProjectCard(prev => prev + 1)}
                    className="absolute right-2 md:right-0 top-1/2 -translate-y-1/2 md:translate-x-16 text-orange-500/70 hover:text-orange-500 transition-colors bg-black/50 md:bg-transparent rounded-full p-2 md:p-0">
                    <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}

                {/* 指示点 */}
                <div className="flex justify-center gap-2 mt-4 md:mt-6">
                  {projects.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentProjectCard(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        currentProjectCard === index
                          ? 'bg-orange-500 w-8'
                          : 'bg-orange-500/30 hover:bg-orange-500/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-orange-500/50 animate-bounce z-20 cursor-pointer hover:text-orange-500/80 transition-colors"
               onClick={goToNextScreen}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Screen 3: Fluid Review */}
        <section className="relative h-screen w-screen overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-900/30 via-black to-blue-900/30">
            {/* 流体球往右移动 */}
            <div className="absolute inset-0 scale-150 translate-x-32">
              <Spline
                scene="https://prod.spline.design/u-vY-K08WMRC0TAn/scene.splinecode"
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Glow Effect - 跟随球的位置 */}
          <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/20 rounded-full blur-3xl" />

          {/* 内容方框往左移动 */}
          <div className="relative z-10 h-full flex flex-col items-start justify-center pl-6 md:pl-16 pr-6 md:pr-0 py-20">
            <h2 className="text-3xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-blue-400 mb-8 md:mb-12"
                style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
              VIBE CODING
            </h2>

            {/* Vibe卡片 */}
            <div className="relative w-full max-w-2xl">
              <div className="bg-black/70 backdrop-blur-xl border border-white/20 rounded-2xl p-6 md:p-10 min-h-[400px] md:min-h-[450px]"
                   style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                  <span className="text-3xl md:text-5xl">{vibeCards[currentVibeCard].icon}</span>
                  <h3 className={`text-xl md:text-3xl font-bold text-${vibeCards[currentVibeCard].color}-400`}>
                    {vibeCards[currentVibeCard].title}
                  </h3>
                </div>

                <div className="space-y-4 md:space-y-6 text-sm md:text-base">
                  {vibeCards[currentVibeCard].content.map((item, index) => (
                    <div key={index}>
                      {item.subtitle && (
                        <div className={`border-l-2 border-${vibeCards[currentVibeCard].color}-500/50 pl-3 md:pl-4 mb-3 md:mb-4`}>
                          <p className="text-white font-medium mb-1 md:mb-2">{item.subtitle}</p>
                          <p className="text-gray-200 leading-relaxed">{item.text}</p>
                        </div>
                      )}
                      {!item.subtitle && (
                        <p className="text-gray-200 leading-relaxed whitespace-pre-line text-center">
                          {item.text}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 左右箭头 - 移动端显示在卡片内 */}
              {currentVibeCard > 0 && (
                <button
                  onClick={() => setCurrentVibeCard(prev => prev - 1)}
                  className="absolute left-2 md:left-0 top-1/2 -translate-y-1/2 md:-translate-x-16 text-blue-500/70 hover:text-blue-500 transition-colors bg-black/50 md:bg-transparent rounded-full p-2 md:p-0">
                  <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}
              {currentVibeCard < vibeCards.length - 1 && (
                <button
                  onClick={() => setCurrentVibeCard(prev => prev + 1)}
                  className="absolute right-2 md:right-0 top-1/2 -translate-y-1/2 md:translate-x-16 text-blue-500/70 hover:text-blue-500 transition-colors bg-black/50 md:bg-transparent rounded-full p-2 md:p-0">
                  <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}

              {/* 指示点 */}
              <div className="flex justify-center gap-2 mt-4 md:mt-6">
                {vibeCards.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentVibeCard(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      currentVibeCard === index
                        ? 'bg-blue-500 w-8'
                        : 'bg-blue-500/30 hover:bg-blue-500/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-blue-500/50 animate-bounce z-20 cursor-pointer hover:text-blue-500/80 transition-colors"
               onClick={goToNextScreen}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </section>

        {/* Screen 4: AI Avatar */}
        <section className="relative h-screen w-screen bg-gradient-to-br from-purple-950 via-black to-purple-900">
          <div className="absolute inset-0">
            <div className="absolute right-0 top-0 w-1/2 h-full">
              <Spline
                scene="https://prod.spline.design/8HY2lDXX59kvOi31/scene.splinecode"
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Glow Effect for Robot */}
          <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />

          <div className="relative z-10 h-full flex items-center px-6 md:px-20">
            <div className="w-full md:w-1/2 max-w-xl">
              <h2 className="text-3xl md:text-5xl font-bold text-purple-300 mb-6 md:mb-8"
                  style={{
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                    textShadow: '0 0 30px rgba(168,85,247,0.6)'
                  }}>
                AI COMPANION
              </h2>

              <div className="bg-purple-950/40 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-4 md:p-6 h-[450px] md:h-[500px] flex flex-col">
                <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-3 md:space-y-4 mb-3 md:mb-4 scrollbar-thin scrollbar-thumb-purple-500/30 scrollable-content">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`rounded-lg p-3 md:p-4 ${
                        msg.role === 'assistant'
                          ? 'bg-purple-900/30 border-l-4 border-purple-500'
                          : 'bg-purple-800/20 border-l-4 border-purple-400 ml-4 md:ml-8'
                      }`}
                    >
                      {msg.role === 'assistant' && (
                        <p className="text-xs md:text-sm text-purple-300 mb-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          AI_AGENT
                        </p>
                      )}
                      {msg.role === 'user' && (
                        <p className="text-xs md:text-sm text-purple-400 mb-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          YOU
                        </p>
                      )}
                      <p className="text-gray-200 text-sm md:text-base whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </p>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="bg-purple-900/30 rounded-lg p-3 md:p-4 border-l-4 border-purple-500">
                      <p className="text-xs md:text-sm text-purple-300 mb-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        AI_AGENT
                      </p>
                      <p className="text-gray-400 flex items-center gap-2">
                        <span className="inline-block w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                        <span className="inline-block w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></span>
                        <span className="inline-block w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></span>
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 md:gap-3">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入你的问题..."
                    disabled={isLoading}
                    className="flex-1 bg-black/50 border border-purple-500/30 rounded-lg px-3 md:px-4 py-2 md:py-3 text-sm md:text-base text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/60 disabled:opacity-50"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isLoading || !inputValue.trim()}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-lg transition-colors font-bold text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed">
                    {isLoading ? '...' : '发送'}
                  </button>
                </div>

                <p className="text-xs text-gray-500 mt-2 md:mt-3 text-center" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  * 由千问API驱动 - 熵翎的数字分身
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Screen Indicator */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 space-y-4">
        {[0, 1, 2, 3].map((index) => (
          <button
            key={index}
            onClick={() => {
              if (!isScrolling) {
                setIsScrolling(true)
                setCurrentScreen(index)
                setTimeout(() => setIsScrolling(false), 1000)
              }
            }}
            className={`block w-3 h-3 rounded-full transition-all duration-300 ${
              currentScreen === index
                ? 'bg-white scale-125'
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </main>
  )
}
