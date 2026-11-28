import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { fetchPokemonListWithJapaneseNames } from '../api/pokemonWithJapaneseName'
import type { PokemonWithJapaneseName } from '../api/pokemonWithJapaneseName'
import PokemonCard from '../components/PokemonCard'
import { INITIAL_POKEMON_LIST_LIMIT } from '../config'
import { apiQueryKeys } from '../queryKeys'

const PAGE_SIZE = INITIAL_POKEMON_LIST_LIMIT

function PokemonList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isFetching,
    status,
    isLoading,
    refetch,
  } = useInfiniteQuery({
    queryKey: apiQueryKeys.pokemon.list,
    queryFn: ({ pageParam }) =>
      fetchPokemonListWithJapaneseNames(pageParam, PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.next ? pages.length * PAGE_SIZE : undefined,
  })

  const loadMoreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          hasNextPage &&
          !isFetching &&
          !isFetchNextPageError
        ) {
          void fetchNextPage()
        }
      },
      { threshold: 1 },
    )

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current)
    }

    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError])

  if (isLoading) return <PokemonListSkeleton />

  if (status === 'error' && !data) {
    return (
      <div className="p-4 text-center">
        <p role="alert">
          ポケモン一覧を読み込めませんでした。接続を確認して、もう一度お試しください。
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-3 rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          再読み込み
        </button>
      </div>
    )
  }

  const pokemonList =
    data?.pages.flatMap((page) => page.results) ?? []

  return (
    <section className="p-4">
      {status === 'error' && !isFetchNextPageError ? (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-red-800">
          <p role="alert">
            一覧を更新できませんでした。前に読み込んだ内容を表示しています。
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

      {pokemonList.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {pokemonList.map((pokemon: PokemonWithJapaneseName) => (
            <PokemonCard key={pokemon.name} pokemon={pokemon} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-gray-600">
          表示できるポケモンがありません。
        </p>
      )}

      <div
        ref={loadMoreRef}
        className="flex min-h-20 flex-col items-center justify-center gap-2 py-4"
      >
        {isFetchingNextPage ? (
          <div
            role="status"
            aria-label="読み込み中"
            className="h-6 w-6 animate-spin rounded-full border-b-2 border-gray-900"
          />
        ) : isFetchNextPageError ? (
          <>
            <p role="alert">続きの読み込みに失敗しました。</p>
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              disabled={isFetching}
              className="text-blue-700 underline disabled:opacity-50"
            >
              続きを再読み込み
            </button>
          </>
        ) : hasNextPage ? (
          <button
            type="button"
            onClick={() => void fetchNextPage()}
            disabled={isFetching}
            className="text-blue-700 underline disabled:opacity-50"
          >
            続きを読み込む
          </button>
        ) : null}
      </div>
    </section>
  )
}

function PokemonListSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
      aria-label="ポケモン一覧を読み込み中"
    >
      {Array.from({ length: 18 }, (_, index) => (
        <div key={index} className="rounded-lg bg-white p-4 shadow-md">
          <Skeleton height={120} />
          <Skeleton className="mt-2" width={100} height={20} />
          <Skeleton className="mt-1" width={80} height={16} />
        </div>
      ))}
    </div>
  )
}

export default PokemonList
