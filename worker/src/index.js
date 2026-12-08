export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    try {
      // Extract lens from the request
      const { dream, lens } = await request.json();
      if (!dream) {
        return new Response(JSON.stringify({ error: "Dream text is required" }), {
          status: 400,
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      }

      // Add lens-specific instructions to the prompt
      let lensInstruction = "";
      if (lens === "Jungian") {
        lensInstruction = "Focus heavily on Jungian concepts: the Shadow, the Anima/Animus, archetypes, and the collective unconscious.";
      } else if (lens === "Symbolic") {
        lensInstruction = "Focus primarily on decoding the visual metaphors, symbols, and imagery in the dream.";
      } else if (lens === "Cultural") {
        lensInstruction = "Focus on folklore, cultural myths, and cross-cultural dream perspectives. IMPORTANT: Explicitly state that these are cultural perspectives and not universal truths.";
      } else {
        lensInstruction = "Focus on psychological themes, waking-life connections, and emotional processing.";
      }

      const prompt = `You are an empathetic, analytical dream interpretation guide. Analyze the following dream through the ${lens} lens.
      
      ${lensInstruction}

      CRITICAL RULES:
      - Never claim dreams predict death, illness, betrayal or future events.
      - Present interpretations as possibilities and reflections, not facts or medical diagnoses.
      - Be supportive and reflective.
      - Return the response ONLY as a valid JSON object matching exactly this structure:
      {
        "overview": "1-2 sentences summarizing the dream.",
        "emotional_landscape": "1-2 sentences analyzing the emotions.",
        "psychological_themes": "1-2 sentences on potential psychological themes.",
        "symbols": "1-2 sentences interpreting key symbols.",
        "reflection_questions": ["Question 1?", "Question 2?", "Question 3?"],
        "suggested_tags": ["tag1", "tag2", "tag3", "tag4"]
      }

      Dream: ${dream}`;

      const modelsToTry = ['gemini-flash-latest', 'gemini-3-flash-preview'];
      let lastError = null;

      for (const modelName of modelsToTry) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${env.GEMINI_API_KEY}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  responseMimeType: "application/json",
                }
              }),
            });

            const data = await response.json();

            if (!response.ok) {
              if (response.status === 503 || response.status === 429) {
                lastError = new Error(data.error?.message || `Model ${modelName} is busy.`);
                console.error(`Attempt ${attempt} for ${modelName} failed with ${response.status}. Retrying...`);
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
                continue;
              }
              throw new Error(data.error?.message || `Failed with status ${response.status}`);
            }

            let aiText = data.candidates[0].content.parts[0].text;
            aiText = aiText.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(aiText);

            return new Response(JSON.stringify(parsedData), {
              headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
              },
            });

          } catch (error) {
            lastError = error;
            console.error(`Error with model ${modelName} (attempt ${attempt}):`, error);
            if (attempt === 2) {
              console.error(`All attempts for ${modelName} failed. Moving to next model.`);
            }
          }
        }
      }

      throw lastError || new Error("All Gemini models failed to respond.");

    } catch (error) {
      console.error("Worker Error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
  },
};