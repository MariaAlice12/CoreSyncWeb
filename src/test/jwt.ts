/** JWT de teste (assinatura falsa): só o payload importa para o front. */
export function fakeJwt(payload: Record<string, unknown>): string {
  const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.assinatura`
}

export const inSeconds = (s: number) => Math.floor(Date.now() / 1000) + s
