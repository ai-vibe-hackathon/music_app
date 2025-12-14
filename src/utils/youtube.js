/**
 * Extract YouTube video ID and generate thumbnail URL
 * @param {string} youtubeUrl - The YouTube URL
 * @param {string} quality - Thumbnail quality: 'default', 'hq', 'mq', 'sd', 'maxres'
 * @returns {string|null} - The thumbnail URL or null if invalid
 */
export const getYouTubeThumbnail = (youtubeUrl, quality = 'hq') => {
  if (!youtubeUrl) return null

  try {
    // Extract video ID from various YouTube URL formats
    const url = new URL(youtubeUrl)
    let videoId = null

    if (url.hostname === 'youtu.be') {
      // Short URL format: https://youtu.be/VIDEO_ID
      videoId = url.pathname.slice(1)
    } else if (url.hostname.includes('youtube.com')) {
      // Standard URL format: https://www.youtube.com/watch?v=VIDEO_ID
      videoId = url.searchParams.get('v')
    }

    if (videoId) {
      // Remove any additional parameters (e.g., timestamp)
      videoId = videoId.split('&')[0]

      // YouTube thumbnail URL formats:
      // - default.jpg (120x90)
      // - mqdefault.jpg (320x180)
      // - hqdefault.jpg (480x360)
      // - sddefault.jpg (640x480)
      // - maxresdefault.jpg (1280x720) - not always available
      const qualityMap = {
        'default': 'default',
        'mq': 'mqdefault',
        'hq': 'hqdefault',
        'sd': 'sddefault',
        'maxres': 'maxresdefault'
      }

      const thumbnailQuality = qualityMap[quality] || 'hqdefault'
      return `https://img.youtube.com/vi/${videoId}/${thumbnailQuality}.jpg`
    }
  } catch (error) {
    console.error('Error parsing YouTube URL:', error)
  }

  return null
}

/**
 * Extract YouTube video ID from URL
 * @param {string} youtubeUrl - The YouTube URL
 * @returns {string|null} - The video ID or null if invalid
 */
export const getYouTubeVideoId = (youtubeUrl) => {
  if (!youtubeUrl) return null

  try {
    const url = new URL(youtubeUrl)

    if (url.hostname === 'youtu.be') {
      return url.pathname.slice(1).split('&')[0]
    } else if (url.hostname.includes('youtube.com')) {
      return url.searchParams.get('v')
    }
  } catch (error) {
    console.error('Error parsing YouTube URL:', error)
  }

  return null
}
