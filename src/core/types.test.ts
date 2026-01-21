// ============================================================================
// Core Types Tests
// ============================================================================

import { describe, it, expect } from 'vitest'
import { 
  AUDIO_CONFIG, 
  FREQUENCY_BANDS, 
  DEFAULT_GRID_CONFIG,
  THEME 
} from '@core/constants'

describe('Core Constants', () => {
  describe('AUDIO_CONFIG', () => {
    it('should have valid FFT size (power of 2)', () => {
      expect(AUDIO_CONFIG.FFT_SIZE).toBe(1024)
      expect(Math.log2(AUDIO_CONFIG.FFT_SIZE) % 1).toBe(0)
    })

    it('should have valid sample rate', () => {
      expect(AUDIO_CONFIG.SAMPLE_RATE).toBe(44100)
    })

    it('should have decibel range', () => {
      expect(AUDIO_CONFIG.MIN_DECIBELS).toBeLessThan(AUDIO_CONFIG.MAX_DECIBELS)
    })
  })

  describe('FREQUENCY_BANDS', () => {
    it('should have all frequency bands defined', () => {
      const expectedBands = ['sub', 'bass', 'lowMid', 'mid', 'highMid', 'presence', 'brilliance']
      expectedBands.forEach(band => {
        expect(FREQUENCY_BANDS).toHaveProperty(band)
        expect(FREQUENCY_BANDS[band as keyof typeof FREQUENCY_BANDS]).toHaveProperty('min')
        expect(FREQUENCY_BANDS[band as keyof typeof FREQUENCY_BANDS]).toHaveProperty('max')
      })
    })

    it('should have bands in ascending order', () => {
      let prevMax = 0
      Object.values(FREQUENCY_BANDS).forEach(band => {
        expect(band.min).toBeGreaterThanOrEqual(prevMax)
        expect(band.max).toBeGreaterThan(band.min)
        prevMax = band.max
      })
    })
  })

  describe('DEFAULT_GRID_CONFIG', () => {
    it('should have valid grid size', () => {
      expect(DEFAULT_GRID_CONFIG.size).toBe(512)
    })

    it('should have valid mapping mode', () => {
      expect(DEFAULT_GRID_CONFIG.mappingMode).toBe('center-outward')
    })

    it('should have valid colors', () => {
      expect(DEFAULT_GRID_CONFIG.baseColor).toHaveLength(3)
      expect(DEFAULT_GRID_CONFIG.accentColor).toHaveLength(3)
    })
  })

  describe('THEME', () => {
    it('should have all required color properties', () => {
      expect(THEME.background).toBeDefined()
      expect(THEME.neonCyan).toBeDefined()
      expect(THEME.nodeInput).toBeDefined()
    })

    it('should have valid hex colors', () => {
      const hexColorRegex = /^#[0-9a-fA-F]{6}$/
      expect(THEME.background).toMatch(hexColorRegex)
      expect(THEME.neonCyan).toMatch(hexColorRegex)
    })
  })
})
