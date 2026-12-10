import type { WatchCapabilities } from '@/features/watches';
import { AppError } from '@/shared/lib/errors';

/** The watch screen shows at most `textMaxChars` characters. */
export function assertTextFits(text: string, capabilities: WatchCapabilities): void {
  const length = Array.from(text.trim()).length;
  if (length === 0) {
    throw new AppError('invalid_input', 'Empty message');
  }
  if (length > capabilities.textMaxChars) {
    throw new AppError('limit_reached', 'Text too long for the watch', { limit: capabilities.textMaxChars });
  }
}
