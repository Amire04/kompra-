import type { Counterparty } from './types'

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined

function buildMockResponse(counterparty: Counterparty, question: string): string {
  const { name, k_score, risk_level, flags, risk_summary } = counterparty

  if (question.includes('риск') || question.includes('почему')) {
    const flagTexts = flags.map(f => `• ${f.text}`).join('\n')
    return `**${name} — K-Score ${k_score}/100 (${risk_level} риск)**\n\nОсновные факторы:\n${flagTexts || '• Существенных негативных факторов не выявлено'}\n\n${risk_summary}`
  }

  if (question.includes('договор') || question.includes('заключ')) {
    if (k_score >= 75) return `✅ **Рекомендация: Заключать.** ${risk_summary}`
    if (k_score >= 50) return `⚠️ **Рекомендация: Запросить документы.** ${risk_summary}`
    return `🚫 **Рекомендация: Отказать.** ${risk_summary}`
  }

  if (question.includes('запрос') || question.includes('документ')) {
    if (k_score >= 75) return `По данной компании стандартный пакет документов: устав, свидетельство о регистрации, справка об отсутствии задолженности из КГД.`
    if (k_score >= 50) return `Рекомендуем запросить: устав, финансовую отчётность за 2 года, справку из КГД об отсутствии задолженности, рекомендательные письма.`
    return `С учётом высокого риска рекомендуем: полный пакет учредительных документов, банковские выписки за 6 мес., аудиторское заключение, гарантийное обеспечение.`
  }

  return `${risk_summary}\n\nK-Score: ${k_score}/100 — ${risk_level} уровень риска.`
}

export async function askCopilot(counterparty: Counterparty, question: string): Promise<string> {
  if (!API_KEY) {
    await new Promise(r => setTimeout(r, 800))
    return buildMockResponse(counterparty, question)
  }

  try {
    const systemPrompt = `Ты — Kompra Copilot, AI-ассистент системы проверки контрагентов.
Отвечай кратко, по-русски, только по фактам предоставленного отчёта.
В конце давай чёткую рекомендацию: Заключать / Запросить документы / Отказать.

Данные по контрагенту:
Компания: ${counterparty.name}
БИН/ИИН: ${counterparty.bin}
K-Score: ${counterparty.k_score}/100
Уровень риска: ${counterparty.risk_level}
Флаги: ${counterparty.flags.map(f => f.text).join('; ') || 'нет'}
Positives: ${counterparty.positives.map(p => p.text).join('; ') || 'нет'}
Резюме: ${counterparty.risk_summary}`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 700,
        system: systemPrompt,
        messages: [{ role: 'user', content: question }],
      }),
    })

    const data = await response.json()
    return data.content?.[0]?.text ?? buildMockResponse(counterparty, question)
  } catch {
    return buildMockResponse(counterparty, question)
  }
}
