import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  defaultHeaders: {
    'Accept-Encoding': 'identity',
  },
});

/**
 * Generate a route advisory for commuters based on incident category and cluster size
 */
export async function generateRouteAdvisory(
  category: string,
  description: string,
  report_count: number
): Promise<string> {
  try {
    let retries = 0;
    let response;

    while (retries <= 1) {
      try {
        response = await openai.chat.completions.create({
          messages: [
            {
              role: 'user',
              content: `Based on the reported road infrastructure issue, provide a concise 2-3 sentence advisory for commuters about route alternatives or caution levels.

Issue Category: ${category}
Issue Description: ${description || 'No description provided'}
Number of Similar Reports in Area: ${report_count}

Guidelines:
- If avoidance is recommended, suggest an alternate route type (e.g., "parallel service road", "main arterial route")
- Consider severity based on category and cluster size
- Be practical and actionable
- If the route remains passable, advise on caution level (e.g., "safe but use caution during rain")
- Keep it to 2-3 sentences maximum
- Do NOT include markdown or special formatting`,
            },
          ],
          model: 'gpt-4o-mini',
          max_tokens: 100,
        });
        break;
      } catch (err: any) {
        if (err.status === 400 || retries >= 1) {
          throw err;
        }
        retries++;
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    const content = response!.choices[0].message.content;
    if (typeof content !== 'string') {
      throw new Error('Unexpected response format from OpenAI');
    }

    return content.trim();
  } catch (error) {
    console.error('Error generating route advisory:', error);
    // Return a generic advisory if generation fails
    return 'Please exercise caution in this area and check local traffic updates.';
  }
}

export default openai;
