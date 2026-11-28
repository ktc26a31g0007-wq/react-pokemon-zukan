import { Link, useLocation } from 'react-router-dom'

function Navigation() {
  const { pathname } = useLocation()

  return (
    <nav aria-label="メインナビゲーション" className="bg-gray-100 px-4 py-3">
      <ul className="mx-auto flex max-w-7xl gap-4">
        {pathname !== '/' ? (
          <li>
            <Link
              to="/"
              className="rounded-sm font-medium text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              ← 一覧
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}

export default Navigation
