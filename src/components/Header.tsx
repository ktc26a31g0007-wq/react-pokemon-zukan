import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="bg-blue-700 px-4 py-3 text-white shadow-sm sm:px-6">
      <h1 className="mx-auto max-w-7xl text-xl font-bold sm:text-2xl">
        <Link
          to="/"
          className="inline-flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="h-9 w-9 shrink-0"
            fill="none"
          >
            <path
              d="M20 3.5 34 9v10.5c0 8.3-5.8 14.1-14 17-8.2-2.9-14-8.7-14-17V9l14-5.5Z"
              fill="#FDE047"
              stroke="white"
              strokeWidth="2"
            />
            <path
              d="m13 20 4.5 4.5L27 15"
              stroke="#1D4ED8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          ポケモン図鑑
        </Link>
      </h1>
    </header>
  )
}

export default Header
