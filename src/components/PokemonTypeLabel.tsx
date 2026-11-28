import { pokemonTypesMap } from '../pokemonTypesMap'

type PokemonTypeLabelProps = {
  type: string
}

function getContrastingTextColor(backgroundColor: string): string {
  const toLinear = (offset: number) => {
    const channel =
      Number.parseInt(backgroundColor.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  }
  const luminance =
    0.2126 * toLinear(1) + 0.7152 * toLinear(3) + 0.0722 * toLinear(5)
  const blackContrast = (luminance + 0.05) / 0.05
  const whiteContrast = 1.05 / (luminance + 0.05)
  return blackContrast >= whiteContrast ? '#000000' : '#ffffff'
}

function PokemonTypeLabel({ type }: PokemonTypeLabelProps) {
  const typeInfo = pokemonTypesMap.find(
    (item) => item.jaType === type || item.type === type,
  )
  const backgroundColor = typeInfo?.color ?? '#6b7280'

  return (
    <span
      style={{
        backgroundColor,
        color: getContrastingTextColor(backgroundColor),
      }}
      className="w-fit rounded-full px-3 py-1"
    >
      {typeInfo?.jaType ?? type}
    </span>
  )
}

export default PokemonTypeLabel
