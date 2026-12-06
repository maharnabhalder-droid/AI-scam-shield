import { ApiErrorSchema, ScanResultSchema, type ScanRequest, type ScanResult } from '@scam-shield/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface StreamHandlers {
  onStage?: (stage: string) => void;
  onToken?: (chunk: string) => void;
}

export async function scanContentStream(
  payload: ScanRequest,
  handlers?: StreamHandlers,
): Promise<ScanResult> {
  const response = await fetch(`${API_BASE}/api/scan/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let msg = 'Scan request failed.';
    try {
      const errBody: unknown = await response.json();
      const parsed = ApiErrorSchema.safeParse(errBody);
      if (parsed.success) msg = parsed.data.error.message;
    } catch {
      // Use fallback message
    }
    throw new Error(msg);
  }

  if (!response.body) {
    throw new Error('Streaming response not available.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalResult: ScanResult | null = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';

    for (const block of blocks) {
      const lines = block.split('\n');
      let eventName = 'message';
      let dataStr = '';

      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
      }

      if (!dataStr) continue;
      const parsedData = JSON.parse(dataStr) as Record<string, unknown>;

      if (eventName === 'stage' && typeof parsedData.stage === 'string') {
        handlers?.onStage?.(parsedData.stage);
      } else if (eventName === 'token' && typeof parsedData.chunk === 'string') {
        handlers?.onToken?.(parsedData.chunk);
      } else if (eventName === 'result') {
        const validated = ScanResultSchema.safeParse(parsedData);
        if (validated.success) finalResult = validated.data;
      } else if (eventName === 'error') {
        const msg = typeof parsedData.message === 'string' ? parsedData.message : 'Scan failed.';
        throw new Error(msg);
      }
    }
  }

  if (!finalResult) {
    throw new Error('Incomplete scan response received.');
  }
  return finalResult;
}
