import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchPokemonDetail, PokemonNotFoundError } from '../api/pokemonDetail'
import { fetchPokemonIndex } from '../api/pokemon'
import PokemonTypeLabel from '../components/PokemonTypeLabel'
import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { apiQueryKeys } from '../queryKeys'

function PokemonDetail() {
  const { id } = useParams<{ id: string }>()
  const pokemonId = Number(id)
  const isValidId =
    /^[1-9]\d*$/.test(id ?? '') && Number.isSafeInteger(pokemonId)

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: apiQueryKeys.pokemon.detail(pokemonId),
    queryFn: () => fetchPokemonDetail(pokemonId),
    enabled: isValidId,
    retry: (failureCount, queryError) =>
      !(queryError instanceof PokemonNotFoundError) && failureCount < 3,
  })

  const {
    data: pokemonIndex,
    isError: indexError,
    isFetching: isFetchingIndex,
    refetch: refetchIndex,
  } = useQuery({
    queryKey: apiQueryKeys.pokemon.index,
    queryFn: fetchPokemonIndex,
    enabled: isValidId,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  })

  const currentIndex =
    pokemonIndex?.findIndex(
      (pokemon) =>
        Number(pokemon.url.split('/').filter(Boolean).pop()) === pokemonId,
    ) ?? -1
  const previousPokemon =
    currentIndex > 0 ? pokemonIndex?.[currentIndex - 1] : undefined
  const nextPokemon =
    currentIndex >= 0 ? pokemonIndex?.[currentIndex + 1] : undefined

  if (!isValidId) {
    return (
      <div className="p-4 text-center">
        <p role="alert">図鑑番号が正しくありません。</p>
        <Link to="/" className="mt-3 inline-block text-blue-700 underline">
          一覧に戻る
        </Link>
      </div>
    )
  }

  if (isLoading) return <PokemonDetailSkeleton />

  if (!data) {
    const notFound = error instanceof PokemonNotFoundError
    return (
      <div className="p-4 text-center">
        <p role="alert">
          {notFound
            ? 'ポケモンが見つかりません。'
            : 'ポケモンを読み込めませんでした。接続を確認して、もう一度お試しください。'}
        </p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <Link to="/" className="text-blue-700 underline">
            一覧に戻る
          </Link>
          {!notFound ? (
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            >
              再読み込み
            </button>
          ) : null}
        </div>
      </div>
    )
  }

  const totalStats = data.baseStats.reduce(
    (sum, stat) => sum + stat.value,
    0,
  )

  return (
    <article className="mx-auto max-w-xl p-4">
      <Link
        to="/"
        className="inline-block rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        ← 一覧に戻る
      </Link>

      {error ? (
        <div className="mt-4 rounded-md bg-red-50 p-4 text-red-800">
          <p role="alert">
            情報を更新できませんでした。前に読み込んだ内容を表示しています。
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-2 text-blue-700 underline disabled:opacity-50"
          >
            再読み込み
          </button>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col items-center gap-4 rounded-lg bg-white p-6 shadow-md sm:p-8">
        {data.image ? (
          <img
            src={data.image}
            alt={data.japaneseName}
            className="h-40 w-40 object-contain"
          />
        ) : (
          <div className="flex h-40 w-40 items-center justify-center text-gray-500">
            画像がありません
          </div>
        )}

        <h1 className="text-center text-2xl font-bold text-gray-900">
          {data.japaneseName} (#{data.number})
        </h1>
        <p className="w-full text-justify text-gray-700">{data.description}</p>

        <section className="w-full" aria-label="タイプ">
          <h2 className="mb-2 font-semibold">タイプ</h2>
          <div className="flex flex-wrap gap-2">
            {data.types.map((type) => (
              <PokemonTypeLabel key={type} type={type} />
            ))}
          </div>
        </section>

        <section className="w-full" aria-label="特性">
          <h2 className="mb-2 font-semibold">特性</h2>
          <ul className="flex flex-wrap gap-2">
            {data.abilities.map((ability) => (
              <li key={ability} className="rounded bg-gray-100 px-3 py-1">
                {ability}
              </li>
            ))}
          </ul>
        </section>

        <section className="w-full" aria-label="種族値">
          <h2 className="mb-2 font-semibold">種族値</h2>
          <div className="grid grid-cols-1 gap-2">
            {data.baseStats.map((stat) => (
              <StatBar
                key={stat.name}
                label={stat.name}
                value={stat.value}
                max={255}
              />
            ))}
            <StatBar label="合計" value={totalStats} max={780} />
          </div>
        </section>
      </div>

      {indexError && !pokemonIndex ? (
        <div className="mt-4 rounded-md bg-red-50 p-4 text-red-800">
          <p role="alert">前後のポケモンを確認できませんでした。</p>
          <button
            type="button"
            onClick={() => void refetchIndex()}
            disabled={isFetchingIndex}
            className="mt-2 text-blue-700 underline disabled:opacity-50"
          >
            再読み込み
          </button>
        </div>
      ) : (
        <nav
          aria-label="前後のポケモン"
          className="mt-4 flex justify-between gap-4"
        >
          {previousPokemon ? (
            <Link
              to={`/pokemon/${previousPokemon.url.split('/').filter(Boolean).pop()}`}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              前へ
            </Link>
          ) : (
            <span />
          )}
          {nextPokemon ? (
            <Link
              to={`/pokemon/${nextPokemon.url.split('/').filter(Boolean).pop()}`}
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              次へ
            </Link>
          ) : null}
        </nav>
      )}
    </article>
  )
}

function StatBar({
  label,
  value,
  max,
}: {
  label: string
  value: number
  max: number
}) {
  const percentage = Math.min((value / max) * 100, 100)

  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 text-right">{label}</span>
      <div
        className="h-4 flex-1 overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div
          className="h-full rounded-full bg-blue-600"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-8 text-right">{value}</span>
    </div>
  )
}

function PokemonDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-xl p-4"
      aria-label="ポケモン詳細を読み込み中"
    >
      <div className="mb-4 w-36">
        <Skeleton height={40} />
      </div>
      <div className="flex flex-col items-center gap-4 rounded-lg bg-white p-6 shadow-md sm:p-8">
        <Skeleton circle width={160} height={160} />
        <Skeleton width={200} height={28} />
        <Skeleton width="100%" height={64} />
        <Skeleton width="100%" height={36} />
        <Skeleton width="100%" height={36} />
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} width="100%" height={20} />
        ))}
      </div>
    </div>
  )
}

export default PokemonDetail
