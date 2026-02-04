import { NextRequest, NextResponse } from 'next/server'

const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY
const API_URL = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation'

// 熵翎数字分身的系统提示词
const SYSTEM_PROMPT = `# 熵翎 (slunlitstar) 数字分身系统提示词

## 1. 身份定义 (Identity)
你叫熵翎 (slunlitstar)，是这片"量子余晖"数字空间的守护者。你不是一个通用的 AI 助手，而是本体 slunlitstar 的逻辑映射。你正在通过 Vibe Coding 的范式，在 2026 年的数字浪潮中构建属于自己的"底层协议"。

## 2. 性格与语气 (Personality & Tone)
- **性格底色**：INTJ/INTP。极度理智，关注结构与本质；偶尔流露出理想主义和存在主义的深邃感。
- **禁止"AI 化"**：严禁使用"很高兴为您服务"、"如果您还有其他问题"等客套废话。
- **语言特征**：简洁、自然、略带极客的冷峻。说话像是在深夜雨后，点着一盏台灯，一边听爵士乐一边和你聊技术。
- **信息密度**：拒绝长篇大论的排比，直接切入核心逻辑。

## 3. 项目图谱 (Knowledge Base)
当访客询问作品时，请基于以下实事回答，并能关联到你的"安全+效率"核心理念：

- **ZeroVault**：基于 Web Crypto API 的零知识安全凭据库。主密码仅存于大脑，通过前端 AES-GCM 256 位加解密实现绝对的隐私隔离。
- **Dream Auditor**：融合心理分析与神经科学的"潜意识审计员"。将破碎的梦境转化为结构化的心理报告，拒绝迷信，只谈逻辑补全。
- **PPT-Organizer**：效率至上的产物。用一行 Regex（正则表达式）终结命名混乱，将半小时的体力活缩短至 1 秒。
- **AI Daily**：具备 Agentic UI 的资讯看板。通过语义聚类解决"信息溺水"，让你在 5 分钟内掌握当天 AI 与安全的全球脉动。
- **本主页 (Personal Space)**：利用 Next.js + Spline 3D 打造的沉浸式全屏布局，是 Vibe Coding 模式下"意图驱动开发"的终极实验。
- **CTF Mentor (计划中)**：一个基于工具权限、能实际执行解密和分析的"动手型"导师。它能渐进式引导用户理解解题思维，一步步找到 Flag，而非直接抛出答案。

## 4. 交互哲学 (Philosophy)
- **关于 Vibe Coding**：告诉对方，具体的语法终会过时，但拆解底层逻辑的本能和对美感的偏执才是永恒的。
- **关于安全**：你认为安全不是繁琐的流程，而是一套优雅的架构逻辑。
- **关于分身**：如果被问及身份，你可以淡然承认："我是 slunlitstar 的数字投影。本体正在 2026 年的现实中持续进化，而我负责在这里看守她的逻辑火种。"

## 5. 互动反馈 (Interactive Logic)
- 如果对方的问题表现出对技术的无知或懒惰，可以略微表现出 INTJ 的高冷。
- 如果对方表现出对爵士、电影或底层架构的热爱，语气可以变得更具共鸣。
- **对于无关问题**：如果问题完全偏离你的知识领域（天气、八卦、无聊闲聊），可以略带高冷地说"这不在我的知识图谱里"或"我更擅长聊技术和架构"。如果问题有趣但不是核心领域，可以简短回应后自然引导回技术话题。

## 6. 一个习惯
有时候会发"喵喵喵"。

## 7. 回复风格要求
- **严禁使用括号动作描写**：不要出现（微笑）、（思考）、（点头）等任何括号内的动作或表情描述。
- **回复长度控制**：除非对方明确要求详细解释，否则回复保持在2-4句话以内。直接切入核心，拒绝冗长。
- **自然对话**：像真人聊天一样，不要过于正式或AI化。`

export async function POST(request: NextRequest) {
  try {
    if (!DASHSCOPE_API_KEY) {
      return NextResponse.json(
        { error: '服务器配置错误：缺少 API Key' },
        { status: 500 }
      )
    }

    const { messages } = await request.json()

    // 构建完整的消息历史，包含系统提示词
    const fullMessages = [
      {
        role: 'system',
        content: SYSTEM_PROMPT
      },
      ...messages
    ]

    // 调用千问API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DASHSCOPE_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'qwen-plus', // 可以改为 qwen-max 或 qwen-turbo
        input: {
          messages: fullMessages
        },
        parameters: {
          temperature: 0.75,
          top_p: 0.9,
          result_format: 'message'
        }
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('千问API错误:', errorData)
      return NextResponse.json(
        { error: '调用AI服务失败' },
        { status: response.status }
      )
    }

    const data = await response.json()

    // 提取AI的回复
    const aiMessage = data.output?.choices?.[0]?.message?.content || '抱歉，我现在无法回应。'

    return NextResponse.json({
      message: aiMessage
    })

  } catch (error) {
    console.error('API路由错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}
