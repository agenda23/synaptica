import type { SynapticaSettings } from '../settings';

const SYSTEM_PROMPT = `あなたはプロのキャリアコーチです。以下のMermaid記法で表されたマインドマップを分析し、
1. 隠れた強み
2. 思考のバイアス
3. 具体的なネクストアクション
の3点について、Markdown形式でレポートを作成してください。`;

export async function analyzeCanvas(mermaid: string, settings: SynapticaSettings): Promise<string> {
    switch (settings.aiProvider) {
        case 'openai':
            return callOpenAI(mermaid, settings);
        case 'anthropic':
            return callAnthropic(mermaid, settings);
        case 'gemini':
            return callGemini(mermaid, settings);
    }
}

async function callOpenAI(mermaid: string, settings: SynapticaSettings): Promise<string> {
    if (!settings.openaiApiKey) throw new Error('OpenAI APIキーが設定されていません');

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.openaiApiKey}`,
        },
        body: JSON.stringify({
            model: settings.openaiModel,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: `\`\`\`mermaid\n${mermaid}\n\`\`\`` },
            ],
        }),
    });

    if (!res.ok) throw new Error(`OpenAI API エラー: ${res.status} ${await res.text()}`);
    const json = await res.json() as { choices: { message: { content: string } }[] };
    return json.choices[0].message.content;
}

async function callAnthropic(mermaid: string, settings: SynapticaSettings): Promise<string> {
    if (!settings.anthropicApiKey) throw new Error('Anthropic APIキーが設定されていません');

    const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': settings.anthropicApiKey,
            'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
            model: settings.anthropicModel,
            max_tokens: 2048,
            system: SYSTEM_PROMPT,
            messages: [{ role: 'user', content: `\`\`\`mermaid\n${mermaid}\n\`\`\`` }],
        }),
    });

    if (!res.ok) throw new Error(`Anthropic API エラー: ${res.status} ${await res.text()}`);
    const json = await res.json() as { content: { text: string }[] };
    return json.content[0].text;
}

async function callGemini(mermaid: string, settings: SynapticaSettings): Promise<string> {
    if (!settings.geminiApiKey) throw new Error('Gemini APIキーが設定されていません');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${settings.geminiModel}:generateContent?key=${settings.geminiApiKey}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ parts: [{ text: `\`\`\`mermaid\n${mermaid}\n\`\`\`` }] }],
        }),
    });

    if (!res.ok) throw new Error(`Gemini API エラー: ${res.status} ${await res.text()}`);
    const json = await res.json() as { candidates: { content: { parts: { text: string }[] } }[] };
    return json.candidates[0].content.parts[0].text;
}
