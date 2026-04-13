import { describe, it, expect } from 'vitest'
import { cpuColor, formatBytes, formatLatency, memUsagePercent } from '@/lib/utils'

describe('utils', () => {
  describe('cpuColor', () => {
    it('returns red for >= 90%', () => expect(cpuColor(95)).toBe('bg-red-500'))
    it('returns amber for >= 75%', () => expect(cpuColor(80)).toBe('bg-amber-500'))
    it('returns yellow for >= 50%', () => expect(cpuColor(60)).toBe('bg-yellow-500'))
    it('returns emerald for < 50%', () => expect(cpuColor(30)).toBe('bg-emerald-500'))
  })

  describe('formatBytes', () => {
    it('formats MB correctly', () => expect(formatBytes(512)).toBe('512 MB'))
    it('formats GB correctly', () => expect(formatBytes(2048)).toBe('2.0 GB'))
  })

  describe('formatLatency', () => {
    it('formats milliseconds', () => expect(formatLatency(25.5)).toBe('25.5 ms'))
    it('formats seconds for >= 1000ms', () => expect(formatLatency(2500)).toBe('2.50 s'))
    it('formats microseconds for < 1ms', () => expect(formatLatency(0.5)).toBe('500 µs'))
  })

  describe('memUsagePercent', () => {
    it('calculates used memory %', () => expect(memUsagePercent(4096, 16384)).toBe(75))
    it('handles zero total', () => expect(memUsagePercent(0, 0)).toBe(0))
    it('handles full memory', () => expect(memUsagePercent(0, 8192)).toBe(100))
  })
})
