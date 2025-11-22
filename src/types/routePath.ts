export enum RoutePath {
  LOGIN = '/login',
  HOME = '/home',
  SALE = '/sale',
  SUPPORT = '/support',
  JAPAN = '/japan',
  WAREHOUSE = '/warehouse',
  ACCOUNTANT = '/accountant',
  FEE = '/fee',
  ASSISTANT = '/assistant',
}

export const routeWithParams = (route: string, params: Record<string, unknown> = {}) => {
  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  for (const key in params) {
    const value = params[key] == null ? '' : String(params[key])
    const escKey = escapeRegExp(key)
    route = route.replace(new RegExp(`:${escKey}\\?`, 'g'), value)
    route = route.replace(new RegExp(`:${escKey}(?!\\?)`, 'g'), value)
  }
  return route.replace(/:\w+\?/g, '').replace(/\/$/, '')
}
