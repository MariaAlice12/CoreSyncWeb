export type Role = 'aluno' | 'professor' | 'admin'

const DASHBOARDS: Record<Role, string> = {
  aluno: '/dashboard/atleta',
  professor: '/dashboard/professor',
  admin: '/dashboard/admin',
}

/** Painel de cada perfil; null para papel ausente ou desconhecido. */
export function dashboardPath(role: string | null): string | null {
  return role && Object.hasOwn(DASHBOARDS, role) ? DASHBOARDS[role as Role] : null
}
