export const generateId = (type?: string | number) =>
  type ? `${type}-${crypto.randomUUID()}` : crypto.randomUUID();
