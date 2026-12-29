
// ==========================================
// CREATORHUB AI - NETLIFY BACKEND
// File: netlify/functions/generate.mjs
// ==========================================

export default async (req) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Only POST requests are allowed." }),
      { status: 405, headers }
    );
  }

  try {
    // Check API key
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "API key missing. Check Netlify environment variables."
        }),
        { status: 500, headers }
      );
    }

    // Get user input
    const { topic, tool, tone, length } = await req.json();

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return new Response(
        JSON.stringify({ error: "Please enter a topic." }),
        { status: 400, headers }
      );
    }

    const toolInstructions = {
      caption: "Write an engaging social media caption with a strong opening, relevant emojis and an audience engagement question.",
      script: "Create a complete video script with a hook, introduction, main points, examples, ending and call to action.",
      blog: "Write a well-structured blog with an attractive title, introduction, clear headings, useful details and conclusion.",
      hashtags: "Generate relevant, niche-specific and useful social media hashtags. Avoid irrelevant or repetitive hashtags.",
      youtube: "Write an engaging YouTube description with an opening, video summary, key points, call to action and relevant hashtags.",
      ideas: "Generate 10 original and practical content ideas. Give each idea a short explanation."
    };

    if (!toolInstructions[tool]) {
      return new Response(
        JSON.stringify({ error: "Invalid content creation tool." }),
        { status: 400, headers }
      );
    }

    const instructions = `
You are CreatorHub AI, a professional AI content creation assistant.

Your task:
${toolInstructions[tool]}

Writing tone: ${tone || "Professional"}
Content length: ${length || "Medium"}

Rules:
- Create original, useful and engaging content.
- Understand the user's topic carefully.
- Use clear formatting.
- Follow the selected tool's purpose.
- Do not give generic filler content.
- Return only the finished content.
`;

    // Send request to OpenAI
    const openAIResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-6-luna",
          instructions: instructions,
          input: topic.trim(),
          max_output_tokens: 1500
        })
      }
    );

    const result = await openAIResponse.json();

    if (!openAIResponse.ok) {
      console.error("OpenAI API error:", result);

      return new Response(
        JSON.stringify({
          error: result.error?.message || "OpenAI API request failed."
        }),
        { status: openAIResponse.status, headers }
      );
    }

    // Extract generated text
    const answer = (result.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!answer) {
      return new Response(
        JSON.stringify({ error: "AI returned an empty response. Try again." }),
        { status: 502, headers }
      );
    }

    return new Response(
      JSON.stringify({ answer }),
      { status: 200, headers }
    );

  } catch (error) {
    console.error("Backend error:", error);

    return new Response(
      JSON.stringify({
        error: "Something went wrong. Please try again."
      }),
      { status: 500, headers }
    );
  }
};
