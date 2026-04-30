import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ParsedItem {
  description: string;
  qty: number;
  rate: number;
  unit: string;
  hsnSac: string;
}

export async function parseInvoiceItems(text: string): Promise<ParsedItem[]> {
  const prompt = `
    You are an AI assistant for a Smart Invoice system.
    Extract the list of items from the user's input.
    Provide the output ONLY as a JSON array of objects. Do not include markdown blocks like \`\`\`json.
    Each object must have these exactly named keys:
    - description (string)
    - qty (number)
    - rate (number, use 0 if not specified)
    - unit (string, default to "NOS" if not specified)
    - hsnSac (string, default to "7209" if not specified)

    Example input: "5 chairs 500 each and 10 tables at 1000"
    Example output: 
    [
      {"description": "chair", "qty": 5, "rate": 500, "unit": "NOS", "hsnSac": "7209"},
      {"description": "table", "qty": 10, "rate": 1000, "unit": "NOS", "hsnSac": "7209"}
    ]

    User Input: "${text}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    if (response.text) {
        // Strip markdown backticks if the model ignores the instruction
        let cleanText = response.text.trim();
        if (cleanText.startsWith('```json')) cleanText = cleanText.replace(/```json/g, '');
        if (cleanText.startsWith('```')) cleanText = cleanText.replace(/```/g, '');
        cleanText = cleanText.trim();
        
        const parsed = JSON.parse(cleanText);
        return Array.isArray(parsed) ? parsed : [];
    }
    return [];
  } catch (error) {
    console.error("AI Parse Error:", error);
    return [];
  }
}
