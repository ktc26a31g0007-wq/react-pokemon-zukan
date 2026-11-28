import { API_BASE_URL } from '../config'
import type { Name } from './common.type'
import type {
  FlavorTextEntry,
  Pokemon,
  PokemonAbility,
  PokemonStat,
  PokemonType,
} from './pokemon.type'

export class PokemonNotFoundError extends Error {
  constructor() {
    super('ポケモンが見つかりません')
    this.name = 'PokemonNotFoundError'
  }
}

export type PokemonDetailData = {
  id: number
  number: number
  name: string
  japaneseName: string
  image: string | null
  types: string[]
  abilities: string[]
  description: string
  baseStats: { name: string; value: number }[]
}

type PokemonSpeciesData = {
  id: number
  names: Name[]
  flavor_text_entries: FlavorTextEntry[]
}

type NamedResourceData = {
  names: Name[]
}

const findJapaneseName = (names: Name[], fallbackName: string): string => {
  const japaneseName =
    names.find((name) => name.language.name === 'ja-hrkt') ??
    names.find((name) => name.language.name === 'ja')

  return japaneseName ? japaneseName.name : fallbackName
}

export const fetchPokemonDetail = async (
  id: number,
): Promise<PokemonDetailData> => {
  const response = await fetch(`${API_BASE_URL}/pokemon/${id}`)
  if (response.status === 404) {
    throw new PokemonNotFoundError()
  }
  if (!response.ok) {
    throw new Error('ポケモンの詳細情報の取得に失敗しました')
  }
  const data = (await response.json()) as Pokemon

  const speciesResponse = await fetch(data.species.url)
  if (!speciesResponse.ok) {
    throw new Error('ポケモン種族情報の取得に失敗しました')
  }
  const speciesData = (await speciesResponse.json()) as PokemonSpeciesData
  const japaneseName = findJapaneseName(speciesData.names, data.name)

  const types = await Promise.all(
    data.types.map(async (typeInfo: PokemonType) => {
      const typeResponse = await fetch(typeInfo.type.url)
      if (!typeResponse.ok) {
        throw new Error('タイプ情報の取得に失敗しました')
      }
      const typeData = (await typeResponse.json()) as NamedResourceData
      return findJapaneseName(typeData.names, typeInfo.type.name)
    }),
  )

  const abilities = await Promise.all(
    data.abilities.map(async (abilityInfo: PokemonAbility) => {
      const abilityResponse = await fetch(abilityInfo.ability.url)
      if (!abilityResponse.ok) {
        throw new Error('特性情報の取得に失敗しました')
      }
      const abilityData = (await abilityResponse.json()) as NamedResourceData
      return findJapaneseName(abilityData.names, abilityInfo.ability.name)
    }),
  )

  const baseStats = await Promise.all(
    data.stats.map(async (stat: PokemonStat) => {
      const statResponse = await fetch(
        `${API_BASE_URL}/stat/${stat.stat.name}`,
      )
      if (!statResponse.ok) {
        throw new Error('種族値の取得に失敗しました')
      }
      const statData = (await statResponse.json()) as NamedResourceData
      return {
        name: findJapaneseName(statData.names, stat.stat.name),
        value: stat.base_stat,
      }
    }),
  )

  const flavorTextEntry = speciesData.flavor_text_entries.find(
    (entry: FlavorTextEntry) => entry.language.name === 'ja',
  )
  const description = flavorTextEntry
    ? flavorTextEntry.flavor_text.replace(/\f/g, ' ')
    : '説明文がありません。'

  return {
    id: data.id,
    number: speciesData.id,
    name: data.name,
    japaneseName,
    image:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default ??
      null,
    types,
    abilities,
    description,
    baseStats,
  }
}
