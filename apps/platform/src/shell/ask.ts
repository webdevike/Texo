// What the shell works out from the Ask AI conversation: a message's page link as the user can open it, the page a
// change takes them to by itself (its preview, then the published page), and the one line the phone's peek bar shows.
// Browser-safe, no React.
import type { AssistantLink, AssistantMessage } from '../assistant';
import { activeNav, hasParams, matchRoute } from '../pages';

/**
 * `link` as the user can open it: a detail page's `:params` come from where they are (`here`) or were last on it
 * (`visited`, newest first); a detail page they have not opened yet opens its list instead (the nav page above it in
 * `pages`). Null when there is neither.
 */
export function openable(
  link: AssistantLink,
  here: string,
  visited: readonly string[],
  pages: readonly { path: string; title: string; nav: boolean }[],
): AssistantLink | null {
  if (!hasParams(link.to)) return link;
  const route = [{ path: link.to }];
  const seen = [here, ...visited].find((p) => matchRoute(route, p));
  if (seen) return { ...link, to: seen };
  const list = activeNav(pages, link.to);
  return list ? { label: `Open ${list.title}`, to: list.path } : null;
}

/**
 * The page a change takes the user to by itself: the newest message linking a page of a change, unless already
 * `handled`. A ready round's (`round`) while that draft is in preview, shown as New; a publish note's once live. `build`
 * is the end of the module URL of the build to show it in (`v=<change>` or `v=<change>.<round>`): wait until it is on
 * screen.
 */
export function changeToFollow(
  messages: readonly AssistantMessage[],
  handled: ReadonlySet<string>,
): {
  id: string;
  link: AssistantLink;
  preview: boolean;
  build: string;
} | null {
  const message = messages.findLast((m) => m.link && m.change);
  if (!message || handled.has(message.id)) return null;
  const change = message.change!;
  const preview = message.round !== undefined;
  if (change.state !== (preview ? 'preview' : 'live')) return null;
  const round = preview && message.round! > 1 ? `.${message.round}` : '';
  return {
    id: message.id,
    link: message.link!,
    preview,
    build: `v=${change.id}${round}`,
  };
}

/**
 * The peek bar's one line: what the assistant or its change is doing now (`live`: with the working dots and a timer),
 * else the newest reply's first line, else an invitation.
 */
export function peekLine({
  name,
  messages,
  thinking,
  change,
}: {
  name: string;
  messages: readonly AssistantMessage[];
  thinking: boolean;
  /** The user's change in progress, if any. */
  change: { id: string; state: string } | null;
}): { text: string; live: boolean } {
  if (thinking) return { text: 'Thinking', live: true };
  if (change) {
    const status =
      messages.findLast((m) => m.change?.id === change.id)?.change?.status ??
      'Working on it';
    return { text: status, live: change.state !== 'preview' };
  }
  const reply = messages.findLast(
    (m) => m.role === 'assistant' && m.bubbles.length,
  );
  // Its first line as plain text, markdown marks dropped.
  const line = reply?.bubbles[0]!.split('\n')
    .map((l) => l.replace(/[*_`#>]/g, '').trim())
    .find(Boolean);
  return { text: line || `Ask ${name} anything`, live: false };
}
