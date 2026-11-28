import { Link } from 'react-router-dom'
import type { PokemonWithJapaneseName } from '../api/pokemonWithJapaneseName'

type PokemonCardProps = {
  pokemon: PokemonWithJapaneseName
}

function PokemonCard({ pokemon }: PokemonCardProps) {
  const id = pokemon.url.split('/').filter(Boolean).pop()
  const imageUrl = id
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
    : undefined

  if (!id) {
    throw new Error(`ポケモン詳細URLからIDを取得できません: ${pokemon.url}`)
  }

  return (
    <Link
      to={`/pokemon/${id}`}
      aria-label={`${pokemon.japaneseName}の詳細`}
      className="group rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <article className="flex h-full flex-col items-center rounded-lg bg-white p-4 shadow-md transition-shadow group-hover:shadow-xl">
        <p className="mr-auto text-sm text-gray-500">No. {pokemon.number}</p>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={pokemon.japaneseName}
            className="h-20 w-20 object-contain"
            loading="lazy"
          />
        ) : null}
        <h2 className="mt-2 text-center text-base font-semibold text-gray-900 sm:text-lg">
          {pokemon.japaneseName}
        </h2>
      </article>
    </Link>
  )
}

export default PokemonCard
