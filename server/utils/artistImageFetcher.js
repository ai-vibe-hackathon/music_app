/**
 * Artist Image Fetching Utility
 * Uses public APIs to fetch artist images and generate fallback images
 */

/**
 * Generate a placeholder image URL using UI Avatars
 * @param {string} artistName - The artist name
 * @returns {string} - The placeholder image URL
 */
export function generatePlaceholderImage(artistName) {
  const initials = artistName
    .split(' ')
    .map(word => word[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()

  // Use UI Avatars for placeholder images
  // https://ui-avatars.com
  const params = new URLSearchParams({
    name: artistName,
    size: '400',
    background: 'random',
    color: 'fff',
    bold: 'true',
    format: 'png'
  })

  return `https://ui-avatars.com/api/?${params.toString()}`
}

/**
 * Search for artist image on Wikimedia Commons
 * @param {string} artistName - The artist name
 * @returns {Promise<string|null>} - Image URL or null
 */
async function searchWikimediaImage(artistName) {
  try {
    // Search Wikipedia for the artist
    const searchUrl = `https://en.wikipedia.org/w/api.php?` + new URLSearchParams({
      action: 'query',
      format: 'json',
      prop: 'pageimages',
      piprop: 'original',
      titles: artistName,
      origin: '*'
    })

    const response = await fetch(searchUrl)
    const data = await response.json()

    const pages = data.query?.pages
    if (pages) {
      const page = Object.values(pages)[0]
      if (page?.original?.source) {
        return page.original.source
      }
    }

    return null
  } catch (error) {
    console.error(`Error fetching Wikimedia image for ${artistName}:`, error.message)
    return null
  }
}

/**
 * Search for artist image on MusicBrainz
 * @param {string} artistName - The artist name
 * @returns {Promise<string|null>} - Image URL or null
 */
async function searchMusicBrainzImage(artistName) {
  try {
    // Search MusicBrainz for the artist
    const searchUrl = `https://musicbrainz.org/ws/2/artist?` + new URLSearchParams({
      query: `artist:${artistName}`,
      fmt: 'json',
      limit: '1'
    })

    const headers = {
      'User-Agent': 'Opheleon/1.0 (https://opheleon.com)'
    }

    const response = await fetch(searchUrl, { headers })
    const data = await response.json()

    if (data.artists && data.artists.length > 0) {
      const artistId = data.artists[0].id

      // Try to get artist image from Cover Art Archive
      const imageUrl = `https://coverartarchive.org/release-group/${artistId}/front-500`

      // Check if image exists
      const imageResponse = await fetch(imageUrl, { method: 'HEAD' })
      if (imageResponse.ok) {
        return imageUrl
      }
    }

    return null
  } catch (error) {
    console.error(`Error fetching MusicBrainz image for ${artistName}:`, error.message)
    return null
  }
}

/**
 * Fetch artist image from multiple sources
 * @param {string} artistName - The artist name
 * @returns {Promise<string>} - Image URL (either real or placeholder)
 */
export async function fetchArtistImage(artistName) {
  try {
    // Try Wikimedia first (better quality and free to use)
    const wikimediaImage = await searchWikimediaImage(artistName)
    if (wikimediaImage) {
      console.log(`✓ Found Wikimedia image for ${artistName}`)
      return wikimediaImage
    }

    // Try MusicBrainz as fallback
    const musicbrainzImage = await searchMusicBrainzImage(artistName)
    if (musicbrainzImage) {
      console.log(`✓ Found MusicBrainz image for ${artistName}`)
      return musicbrainzImage
    }

    // If no image found, generate placeholder
    console.log(`⚠ No image found for ${artistName}, using placeholder`)
    return generatePlaceholderImage(artistName)
  } catch (error) {
    console.error(`Error in fetchArtistImage for ${artistName}:`, error)
    return generatePlaceholderImage(artistName)
  }
}
