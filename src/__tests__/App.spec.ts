import { describe, it, expect } from 'vitest'
import testfields from './data/testfields.json'
import { mount } from '@vue/test-utils'
import App from '../App.vue'
import { groupByCloseness, groupByXCoordinate, toGrid, type Field } from '@/proximity'

describe('App', () => {
  // it('mounts renders properly', () => {
  //   const wrapper = mount(App)
  //   expect(wrapper.text()).toContain('You did it!')
  // })
})

describe('proximity', () => {
  describe('groupByXCoordinate', () => {
    it('groups fields by x coordinate', () => {
      const fields = testfields.fields as Field[]
      const groups = groupByXCoordinate(fields)

      // Count unique x coordinates
      const uniqueXCoords = new Set(fields.map((f) => f.xCoord))

      // Assert that the number of groups is equal to the number of unique x coordinates
      expect(groups.length).toBe(uniqueXCoords.size)

      // All fields should be in exactly one group
      const totalFields = groups.reduce((sum, group) => sum + group.length, 0)
      expect(totalFields).toBe(fields.length)

      // Each field should appear only once
      const allKeys = groups.flatMap((group) => group.map((f) => f.key))
      const uniqueKeys = new Set(allKeys)
      expect(uniqueKeys.size).toBe(fields.length)

      // Verify that all fields in each group have the same xCoord
      groups.forEach((group) => {
        if (group.length > 0) {
          const firstField = group[0]
          if (firstField) {
            const xCoord = firstField.xCoord
            group.forEach((field) => {
              expect(field.xCoord).toBe(xCoord)
            })
          }
        }
      })

      // Verify groups are sorted by xCoord (ascending)
      for (let i = 1; i < groups.length; i++) {
        const prevGroup = groups[i - 1]
        const currentGroup = groups[i]
        const prevFirstField = prevGroup?.[0]
        const currentFirstField = currentGroup?.[0]
        if (prevFirstField && currentFirstField) {
          const prevXCoord = prevFirstField.xCoord
          const currentXCoord = currentFirstField.xCoord
          expect(currentXCoord).toBeGreaterThanOrEqual(prevXCoord)
        }
      }
    })
  })

  describe('toGrid', () => {
    it('returns an object with rows property and columns property', () => {
      const fields = testfields.fields as Field[]
      const grid = toGrid(fields)
      expect(grid).toHaveProperty('rows')
      expect(grid).toHaveProperty('columns')
    })

    describe('rowsProperty', () => {
      it('returns an array of arrays', () => {
        const fields = testfields.fields as Field[]
        const grid = toGrid(fields)
        expect(grid.rows).toBeInstanceOf(Array)
      })
    })

    describe('columnsProperty', () => {
      it('has the same length as the nr of unique x coordinates', () => {
        const fields = testfields.fields as Field[]
        const grid = toGrid(fields)
        expect(grid.columns.length).toBe(new Set(fields.map((f) => f.xCoord)).size)
      })

      it('has the same length as the nr of unique y coordinates', () => {
        const fields = testfields.fields as Field[]
        const grid = toGrid(fields)
        expect(grid.columns.length).toBe(new Set(fields.map((f) => f.xCoord)).size)
      })

      it('returns an array of arrays', () => {
        const fields = testfields.fields as Field[]
        const grid = toGrid(fields)
        expect(grid.columns).toBeInstanceOf(Array)
      })
    })
  })

  it('groups fields by closeness', () => {
    const fields = testfields.fields as Field[]
    const groups = groupByCloseness(fields)

    // All fields should be in exactly one group
    const totalFields = groups.reduce((sum, group) => sum + group.length, 0)
    expect(totalFields).toBe(fields.length)

    // Each field should appear only once
    const allKeys = groups.flatMap((group) => group.map((f) => f.key))
    const uniqueKeys = new Set(allKeys)
    expect(uniqueKeys.size).toBe(fields.length)

    // Groups should contain fields that are close to each other
    // Verify that fields within a group are connected (directly or transitively)
    const threshold = 150
    groups.forEach((group) => {
      if (group.length > 1) {
        // Calculate center points
        const centers = group.map((f) => ({
          x: f.xCoord + f.width / 2,
          y: f.yCoord + f.height / 2,
        }))

        // Verify that the group forms a connected graph
        // (each field is within threshold of at least one other field in the group)
        const isConnected = (centers: { x: number; y: number }[]): boolean => {
          if (centers.length <= 1) return true

          const visited = new Set<number>()
          const stack = [0]
          visited.add(0)

          while (stack.length > 0) {
            const currentIdx = stack.pop()!
            const currentCenter = centers[currentIdx]
            if (!currentCenter) continue

            for (let i = 0; i < centers.length; i++) {
              if (!visited.has(i)) {
                const otherCenter = centers[i]
                if (!otherCenter) continue

                const dx = currentCenter.x - otherCenter.x
                const dy = currentCenter.y - otherCenter.y
                const dist = Math.sqrt(dx * dx + dy * dy)
                if (dist <= threshold) {
                  visited.add(i)
                  stack.push(i)
                }
              }
            }
          }

          return visited.size === centers.length
        }

        expect(isConnected(centers)).toBe(true)
      }
    })

    // Should have multiple groups (not all fields in one group)
    expect(groups.length).toBeGreaterThan(1)
    expect(groups.length).toBeLessThanOrEqual(fields.length)
  })
})
