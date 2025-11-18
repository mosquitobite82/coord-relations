export interface Field {
  xCoord: number
  yCoord: number
  key: string
  height: number
  width: number
}

export const groupByCloseness = (fields: Field[], threshold: number = 150): Field[][] => {
  if (fields.length === 0) return []

  // Calculate center point of each field for distance calculation
  const centers = fields.map((field) => ({
    field,
    x: field.xCoord + field.width / 2,
    y: field.yCoord + field.height / 2,
  }))

  // Calculate distance between two centers
  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const dx = a.x - b.x
    const dy = a.y - b.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  // Union-Find structure for grouping
  const parent: number[] = []
  const rank: number[] = []

  for (let i = 0; i < centers.length; i++) {
    parent[i] = i
    rank[i] = 0
  }

  /**
   * Find the root of the set that the element x is in.
   * If the element x is the root of the set, return x.
   * If the element x is not the root of the set, find the root of the set that the element x is in and return it.
   * The path compression is used to flatten the tree so that the next time the find operation is called, the time complexity is O(1).
   * @param x
   * @returns
   */
  const findRoot = (x: number): number => {
    const current = parent[x]
    if (current === undefined || current === x) {
      return x
    }
    parent[x] = findRoot(current) // Path compression
    return parent[x]!
  }

  /**
   * Merge two sets into one.
   * If the two sets are already in the same set, do nothing.
   * If the two sets are not in the same set, merge the two sets into one.
   * The set with the lower rank is merged into the set with the higher rank.
   * If the two sets have the same rank, merge the set with the lower rank into the set with the higher rank and increment the rank of the set with the higher rank.
   * @param x
   * @param y
   * @returns
   */
  const union = (x: number, y: number) => {
    const rootX = findRoot(x)
    const rootY = findRoot(y)

    if (rootX === rootY) return

    const rankX = rank[rootX] ?? 0
    const rankY = rank[rootY] ?? 0

    // Union by rank
    if (rankX < rankY) {
      parent[rootX] = rootY
    } else if (rankX > rankY) {
      parent[rootY] = rootX
    } else {
      parent[rootY] = rootX
      rank[rootX] = (rank[rootX] ?? 0) + 1
    }
  }

  // Group fields that are within threshold distance
  for (let i = 0; i < centers.length; i++) {
    for (let j = i + 1; j < centers.length; j++) {
      const centerI = centers[i]
      const centerJ = centers[j]
      if (centerI && centerJ && distance(centerI, centerJ) <= threshold) {
        union(i, j)
      }
    }
  }

  // Build groups from union-find results
  const groupsMap = new Map<number, Field[]>()
  for (let i = 0; i < centers.length; i++) {
    const root = findRoot(i)
    const group = groupsMap.get(root)
    const center = centers[i]
    if (center) {
      if (!group) {
        groupsMap.set(root, [center.field])
      } else {
        group.push(center.field)
      }
    }
  }

  return Array.from(groupsMap.values())
}

export const groupByXCoordinate = (fields: Field[]): Field[][] => {
  if (fields.length === 0) return []

  // Group fields by their xCoord value
  const groupsMap = new Map<number, Field[]>()

  for (const field of fields) {
    const xCoord = field.xCoord
    const group = groupsMap.get(xCoord)
    if (!group) {
      groupsMap.set(xCoord, [field])
    } else {
      group.push(field)
    }
  }

  // Return groups sorted by xCoord (ascending)
  return Array.from(groupsMap.entries())
    .sort(([x1], [x2]) => x1 - x2)
    .map(([, group]) => group)
}

export interface Grid {
  rows: Field[][]
  columns: Field[][]
}

export const toGrid = (fields: Field[]): Grid => {
  if (fields.length === 0) {
    return { rows: [], columns: [] }
  }

  // Group fields by y coordinate (rows)
  const rowsMap = new Map<number, Field[]>()
  for (const field of fields) {
    const yCoord = field.yCoord
    const row = rowsMap.get(yCoord)
    if (!row) {
      rowsMap.set(yCoord, [field])
    } else {
      row.push(field)
    }
  }

  // Group fields by x coordinate (columns)
  const columnsMap = new Map<number, Field[]>()
  for (const field of fields) {
    const xCoord = field.xCoord
    const column = columnsMap.get(xCoord)
    if (!column) {
      columnsMap.set(xCoord, [field])
    } else {
      column.push(field)
    }
  }

  // Convert to arrays, sorted by coordinate
  const rows = Array.from(rowsMap.entries())
    .sort(([y1], [y2]) => y1 - y2)
    .map(([, group]) => group)

  const columns = Array.from(columnsMap.entries())
    .sort(([x1], [x2]) => x1 - x2)
    .map(([, group]) => group)

  return { rows, columns }
}
