import { isPlan } from "./domain.ts";

export function serviceReturn(value?: string) {
  return value && /^\/services\/[a-z0-9-]{1,80}$/.test(value)
    ? value
    : undefined;
}

export function withServiceReturn(path: string, value?: string) {
  return withReturn(path, serviceReturn(value));
}

export function marketplaceReturn(value?: unknown) {
  if (typeof value !== "string") return undefined;
  if (
    /^\/workspace(?:\/buying(?:\/(?:bids|purchases|reviews|payments))?|\/selling)?$/.test(
      value,
    )
  )
    return value;
  const plan = value.match(/^\/workspace\/selling\/plans\/([A-Za-z]+)$/)?.[1];
  if (plan && isPlan(plan)) return value;
  return serviceReturn(value);
}

export function withMarketplaceReturn(path: string, value?: string) {
  return withReturn(path, marketplaceReturn(value));
}

function withReturn(path: string, target?: string) {
  return target
    ? path +
        (path.includes("?") ? "&" : "?") +
        "returnTo=" +
        encodeURIComponent(target)
    : path;
}
