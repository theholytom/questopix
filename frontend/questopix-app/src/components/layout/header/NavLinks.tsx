import { Link, useRouteContext } from '@tanstack/react-router'
import PathConstants from 'src/routes/PathConstants'
import type { MyRouterContext } from 'src/routes/router'

export const NavLinks: React.FC = () => {
  const context = useRouteContext({ strict: false }) as MyRouterContext;
  const auth = context.auth;

  return (
    <div className="hidden md:flex items-center gap-6">
      {auth?.isAuthenticated ? (
        <>
          <Link to={PathConstants.MY_GAMES} className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg transition-colors">Moje hry</Link>
          <Link to={PathConstants.LOGOUT} className="text-white hover:text-teal-400 transition-colors">Odhlásit se</Link>
        </>
      ) : (
        <>
          <Link to={PathConstants.LOGIN} className="text-white hover:text-teal-400 transition-colors">Přihlásit se</Link>
          <Link to={PathConstants.LOGIN} className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg transition-colors">Začít zdarma</Link>
        </>
      )}
    </div>
  )
}
