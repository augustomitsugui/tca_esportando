import { getRole, homePathFor, needsApproval } from '../lib/roles.js';

// esse arquivo serve pra definir regras de acesso a rotas, baseado no usuário logado e na rota que ele quer acessar
export function resolveGuard(route, user) {
  if (route.redirect) return route.redirect(user);

  if (route.access === 'guest') {
    return user ? homePathFor(user) : null;
  }

  if (route.access === 'private') {
    if (!user) return '/login';

    const pending = needsApproval(user);
    if (route.pendingOnly) return pending ? null : homePathFor(user);
    if (pending) return '/aguardando';

    if (route.roles && !route.roles.includes(getRole(user))) {
      return homePathFor(user);
    }
  }
  return null;
}
