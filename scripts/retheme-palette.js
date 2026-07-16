/**
 * Retints the shared model palette (static/palette.png) toward the
 * "Planet Outpost" look: an alien-survival palette (teal foliage, warm
 * orange/tan ground, pink/magenta accents) rotated from this fork's
 * inherited "Circuit City" neon palette.
 *
 * Usage: node scripts/retheme-palette.js [input] [output]
 * Note: after running this, run `npm run compress` (requires toktx) to
 * regenerate static/palette.ktx used by compressed builds.
 */
import sharp from 'sharp'

const input = process.argv[2] || 'static/palette.png'
const output = process.argv[3] || 'static/palette.png'

const HUE_ROTATION = 40 // degrees
const SATURATION = 1.15
const BRIGHTNESS = 1.05

const buffer = await sharp(input)
    .modulate({ hue: HUE_ROTATION, saturation: SATURATION, brightness: BRIGHTNESS })
    .png()
    .toBuffer()

await sharp(buffer).toFile(output)

console.log(`Palette rethemed: ${input} -> ${output} (hue ${HUE_ROTATION}deg, saturation x${SATURATION})`)
