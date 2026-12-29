export function serviceReturn(value?: string) {
  return value && /^\/services\/[a-z0-9-]{1,80}$/.test(value)
    ? value
    : undefined;
}

export function withServiceReturn(path: string, value?: string) {
  const target = serviceReturn(value);
  return target
    ? path +
        (path.includes("?") ? "&" : "?") +
        "returnTo=" +
        encodeURIComponent(target)
    : path;
}
