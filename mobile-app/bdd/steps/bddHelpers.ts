/**
 * BDD 测试辅助工具：构造标准后端 JSON 信封响应与真实 text/event-stream 分块流
 */
export function jsonEnvelopeResponse<T>(
  data: T,
  options: { code?: string; message?: string | null; status?: number } = {}
): Response {
  const { code = "0", message = null, status = 200 } = options;
  return new Response(JSON.stringify({ code, message, data }), {
    status,
    headers: { "Content-Type": "application/json;charset=UTF-8" }
  });
}

export function sseFramesResponse(
  frames: Array<{ event?: string; data: unknown }>,
  status = 200
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const frame of frames) {
        const lines: string[] = [];
        if (frame.event) {
          lines.push(`event: ${frame.event}`);
        }
        const raw =
          typeof frame.data === "string"
            ? frame.data
            : JSON.stringify(frame.data);
        lines.push(`data: ${raw}`);
        controller.enqueue(encoder.encode(`${lines.join("\n")}\n\n`));
      }
      controller.close();
    }
  });

  return new Response(stream, {
    status,
    headers: { "Content-Type": "text/event-stream;charset=UTF-8" }
  });
}
