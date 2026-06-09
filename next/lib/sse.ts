export function createSSEStream(dockerStream: NodeJS.ReadableStream): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    start(controller) {
      const decoder = new TextDecoder();
      let buffer = '';

      dockerStream.on('data', (chunk: Buffer) => {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.trim()) {
            controller.enqueue(encoder.encode(`data: ${line}\n\n`));
          }
        }
      });

      dockerStream.on('end', () => {
        if (buffer.trim()) {
          controller.enqueue(encoder.encode(`data: ${buffer}\n\n`));
        }
        controller.close();
      });

      dockerStream.on('error', (err) => {
        controller.error(err);
      });
    },
    cancel() {
      if ('destroy' in dockerStream) {
        (dockerStream as NodeJS.ReadableStream & { destroy(): void }).destroy();
      }
    },
  });
}

export function sseResponse(stream: ReadableStream<Uint8Array>): Response {
  return new Response(stream as unknown as BodyInit, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
