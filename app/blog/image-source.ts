export const validImage = (s: unknown): s is string => typeof s === 'string' && s.length <= 2000 && (/^\/(?!\/)[^\s\\]*$/.test(s) || /^https:\/\/[^\s\\]+$/.test(s));
