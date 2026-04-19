const RUNWAY_VERSION = "2024-11-06";
const API_BASE = "https://api.dev.runwayml.com/v1";

export async function handler(event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers,
      body: ""
    };
  }

  const apiKey = process.env.key_9380d861aca5a89fcaea0e0d59cf2071e1fcd873f6ebe23d8402aeb59a02b2308e8f22396946a220e744eece95cdb4d095a9c25d27a8a6645312398d0d95be9b;

  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "key_9380d861aca5a89fcaea0e0d59cf2071e1fcd873f6ebe23d8402aeb59a02b2308e8f22396946a220e744eece95cdb4d095a9c25d27a8a6645312398d0d95be9b missing in Netlify environment variables"
      })
    };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const action = body.action;

    if (action === "create") {
      const payload = {
        model: body.model || "gen4_turbo",
        promptText: body.promptText,
        ratio: body.ratio || "1280:720",
        duration: Number(body.duration || 5)
      };

      if (body.promptImage) {
        payload.promptImage = body.promptImage;
      }

      const res = await fetch(`${API_BASE}/image_to_video`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "X-Runway-Version": RUNWAY_VERSION,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const text = await res.text();

      return {
        statusCode: res.status,
        headers,
        body: text
      };
    }

    if (action === "check") {
      if (!body.taskId) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "taskId is required" })
        };
      }

      const res = await fetch(`${API_BASE}/tasks/${body.taskId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "X-Runway-Version": RUNWAY_VERSION
        }
      });

      const text = await res.text();

      return {
        statusCode: res.status,
        headers,
        body: text
      };
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Invalid action. Use create or check."
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: error.message
      })
    };
  }
}