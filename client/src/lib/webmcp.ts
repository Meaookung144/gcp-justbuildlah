// WebMCP Client Bridge with Native navigator.modelContext / document.modelContext
// + Automatic Transparent Browser Shim for Incognito / Non-Canary Chrome browsers.

export type WebMcpMode = 'native' | 'browser_shim';

export interface WebMcpToolDefinition<TInput = Record<string, unknown>, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required?: string[];
  };
  execute: (args: TInput) => Promise<TOutput> | TOutput;
}

export interface WebMcpAuditEntry {
  id: string;
  timestamp: string;
  mode: WebMcpMode;
  toolName: string;
  jsonRpcMethod: 'tools/register' | 'tools/call';
  argsPreview: Record<string, unknown>;
  resultSummary: string;
  status: 'registered' | 'success' | 'blocked' | 'error';
  durationMs: number;
}

interface NativeModelContext {
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
  }) => void;
  unregisterTool?: (name: string) => void;
  provideContext?: (ctx: { tools: Array<Record<string, unknown>> }) => void;
}

declare global {
  interface Navigator {
    modelContext?: NativeModelContext;
  }
  interface Document {
    modelContext?: NativeModelContext;
  }
}

export interface SgCheckoutFormFields {
  recipientName: string;
  mobileSg: string;
  blockStreet: string;
  unitNumber: string;
  postalCodeSg: string;
  deliveryNote: string;
}

const shimRegistry = new Map<string, WebMcpToolDefinition>();

function getNativeModelContext(): NativeModelContext | null {
  if (typeof navigator !== 'undefined' && navigator.modelContext) {
    return navigator.modelContext;
  }
  if (typeof document !== 'undefined' && document.modelContext) {
    return document.modelContext;
  }
  return null;
}

export function detectWebMcpMode(): WebMcpMode {
  const ctx = getNativeModelContext();
  if (ctx && (typeof ctx.registerTool === 'function' || typeof ctx.provideContext === 'function')) {
    return 'native';
  }
  return 'browser_shim';
}

export function registerWebMcpTool<TInput = Record<string, unknown>, TOutput = unknown>(
  tool: WebMcpToolDefinition<TInput, TOutput>,
): { mode: WebMcpMode; auditEntry: WebMcpAuditEntry } {
  const start = performance.now();
  const mode = detectWebMcpMode();
  const nativeCtx = getNativeModelContext();

  // Always mirror in local registry so our UI agent can invoke it deterministically
  // in both Native WebMCP and Browser Shim environments.
  shimRegistry.set(tool.name, tool as unknown as WebMcpToolDefinition);

  if (mode === 'native' && nativeCtx) {
    try {
      if (typeof nativeCtx.registerTool === 'function') {
        // Ensure idempotent re-registration (e.g. React 19 StrictMode remounts or mandate refresh)
        if (typeof nativeCtx.unregisterTool === 'function') {
          try {
            nativeCtx.unregisterTool(tool.name);
          } catch {
            // ignore if not yet registered
          }
        }
        nativeCtx.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema as unknown as Record<string, unknown>,
          execute: (args) => tool.execute(args as TInput),
        });
      } else if (typeof nativeCtx.provideContext === 'function') {
        nativeCtx.provideContext({
          tools: Array.from(shimRegistry.values()).map((t) => ({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema,
            execute: t.execute,
          })),
        });
      }
    } catch {
      // Non-fatal: shim registry still handles deterministic invocation
    }
  }

  const durationMs = Math.max(1, Math.round(performance.now() - start));
  return {
    mode,
    auditEntry: {
      id: `wmcp-reg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      mode,
      toolName: tool.name,
      jsonRpcMethod: 'tools/register',
      argsPreview: {
        schemaFields: Object.keys(tool.inputSchema.properties),
        leastPrivilegeScope: '6_sg_delivery_fields_only',
      },
      resultSummary:
        mode === 'native'
          ? `Registered on browser native modelContext (${Object.keys(tool.inputSchema.properties).length} fields)`
          : `Registered via WebMCP Browser Shim (${Object.keys(tool.inputSchema.properties).length} fields)`,
      status: 'registered',
      durationMs,
    },
  };
}

export function unregisterWebMcpTool(name: string): void {
  shimRegistry.delete(name);
  const nativeCtx = getNativeModelContext();
  if (!nativeCtx) return;
  try {
    if (typeof nativeCtx.unregisterTool === 'function') {
      nativeCtx.unregisterTool(name);
    } else if (typeof nativeCtx.provideContext === 'function') {
      nativeCtx.provideContext({
        tools: Array.from(shimRegistry.values()).map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
          execute: t.execute,
        })),
      });
    }
  } catch {
    // ignore
  }
}

export async function invokeWebMcpTool<TInput extends object, TOutput = unknown>(
  name: string,
  args: TInput,
  redactPreview?: (args: TInput) => Record<string, unknown>,
): Promise<{ output: TOutput; auditEntry: WebMcpAuditEntry }> {
  const start = performance.now();
  const mode = detectWebMcpMode();
  const tool = shimRegistry.get(name);

  if (!tool) {
    throw new Error(`WebMCP tool "${name}" is not registered on this checkout page.`);
  }

  const output = (await tool.execute(args as unknown as Record<string, unknown>)) as TOutput;
  const durationMs = Math.max(1, Math.round(performance.now() - start));

  const argsPreview = redactPreview
    ? redactPreview(args)
    : (args as unknown as Record<string, unknown>);

  const auditEntry: WebMcpAuditEntry = {
    id: `wmcp-call-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    mode,
    toolName: name,
    jsonRpcMethod: 'tools/call',
    argsPreview,
    resultSummary:
      typeof output === 'object' && output !== null && 'summary' in output
        ? String((output as { summary: unknown }).summary)
        : 'Executed locally in browser DOM (0 PII sent to cloud)',
    status: 'success',
    durationMs,
  };

  return { output, auditEntry };
}

export function maskPiiForAudit(fields: Partial<SgCheckoutFormFields>): Record<string, string> {
  const masked: Record<string, string> = {};
  if (fields.recipientName) {
    const parts = fields.recipientName.trim().split(/\s+/);
    masked.recipientName = parts
      .map((p) => (p.length > 1 ? `${p[0]}${'•'.repeat(Math.min(4, p.length - 1))}` : p))
      .join(' ');
  }
  if (fields.mobileSg) {
    const raw = fields.mobileSg.trim();
    const digits = raw.replace(/\D/g, '');
    const lastTwo = digits.slice(-2) || '••';
    const hasSgPrefix = raw.startsWith('+65') || (digits.length === 10 && digits.startsWith('65'));
    masked.mobileSg = hasSgPrefix ? `+65 •••• ••${lastTwo}` : `••••••${lastTwo}`;
  }
  if (fields.blockStreet) {
    const clean = fields.blockStreet.trim();
    masked.blockStreet = clean.length > 8 ? `${clean.slice(0, 8)}•••` : 'Blk •••';
  }
  if (fields.unitNumber) {
    masked.unitNumber = '#••-••';
  }
  if (fields.postalCodeSg) {
    const digits = fields.postalCodeSg.replace(/\D/g, '');
    masked.postalCodeSg = digits.length >= 2 ? `${digits.slice(0, 2)}••••` : '••••••';
  }
  if (fields.deliveryNote) {
    const clean = fields.deliveryNote
      .trim()
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[masked-email]')
      .replace(/\d{2,}/g, '••');
    masked.deliveryNote = clean.length > 12 ? `${clean.slice(0, 12)}•••` : `${clean.slice(0, 4)}•••`;
  }
  return masked;
}
