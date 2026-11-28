import { Link, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import Navigation from './components/Navigation'
import PokemonDetail from './pages/PokemonDetail'
import PokemonList from './pages/PokemonList'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <Navigation />
      <main className="w-full flex-1">
        <Routes>
          <Route path="/" element={<PokemonList />} />
          <Route path="/pokemon/:id" element={<PokemonDetail />} />
          <Route
            path="*"
            element={
              <div className="p-6 text-center">
                <h2 className="text-xl font-semibold">
                  ページが見つかりません。
                </h2>
                <Link
                  to="/"
                  className="mt-3 inline-block text-blue-700 underline"
                >
                  一覧に戻る
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
