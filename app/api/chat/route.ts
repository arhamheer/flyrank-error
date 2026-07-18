import { groq } from "@ai-sdk/groq";
import { streamText } from "ai";

export const runtime = "edge";
export const maxDuration = 30;

/**
 * Sabotage triggers for manual testing (see README "Test by sabotage").
 * Type one of these as your message and send it:
 *   TEST_429       -> simulates a rate-limit response
 *   TEST_500       -> simulates a generic server error
 *   TEST_MIDSTREAM -> simulates a connection dying after the stream starts
 */
function checkSabotage(text: string): Response | null {
  if (text.includes("TEST_429")) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded. Please wait and try again." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }
  if (text.includes("TEST_500")) {
    return new Response(
      JSON.stringify({ error: "Internal server error." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
  return null;
}

export async function POST(req: Request) {
  let messages;
  try {
    const body = await req.json();
    messages = body.messages;
  } catch {
    return new Response(
      JSON.stringify({ error: "Malformed request body." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Empty input guard
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(
      JSON.stringify({ error: "No message provided." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const lastMessage = messages[messages.length - 1];
  const lastText: string =
    typeof lastMessage?.content === "string" ? lastMessage.content : "";

  const sabotaged = checkSabotage(lastText);
  if (sabotaged) return sabotaged;

  if (!process.env.GROQ_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Server is missing GROQ_API_KEY." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const result = await streamText({
      model: groq(process.env.GROQ_MODEL || "llama-3.3-70b-versatile"),
      messages,
    });

    const dataStreamResponse = result.toDataStreamResponse({
      // By default the SDK masks stream errors for safety.
      // We surface a short, non-sensitive message to the client instead.
      getErrorMessage(error) {
        console.error("Stream error:", error);
        return "The response was interrupted. You can retry.";
      },
    });

    // TEST_MIDSTREAM: let a couple of chunks through, then kill the stream
    // to simulate a dropped connection / mid-stream API failure.
    if (lastText.includes("TEST_MIDSTREAM")) {
      const reader = dataStreamResponse.body!.getReader();
      let chunkCount = 0;
      const sabotagedStream = new ReadableStream({
        async pull(controller) {
          const { done, value } = await reader.read();
          if (done) {
            controller.close();
            return;
          }
          chunkCount++;
          if (chunkCount > 2) {
            controller.error(new Error("Simulated mid-stream failure"));
            return;
          }
          controller.enqueue(value);
        },
      });
      return new Response(sabotagedStream, {
        headers: dataStreamResponse.headers,
      });
    }

    return dataStreamResponse;
  } catch (err) {
    console.error("Chat route error:", err);
    return new Response(
      JSON.stringify({ error: "Failed to reach the model. Please retry." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
