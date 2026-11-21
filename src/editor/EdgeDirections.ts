import { DIRECTION } from '../constants/direction'
import { MAP_COLUMNS, MAP_ROWS } from './editorConstants'

// Directions that go from an edge tile to the inside of the map: the enemies enter the map by the start tile.
// A corner has two. The order is the order in which they are offered
export const getInwardDirections = (
  column: number,
  row: number,
  rows: number = MAP_ROWS,
  columns: number = MAP_COLUMNS,
): number[] => {
  const directions: number[] = []
  if (column === 0) directions.push(DIRECTION.RIGHT)
  if (column === columns - 1) directions.push(DIRECTION.LEFT)
  if (row === 0) directions.push(DIRECTION.DOWN)
  if (row === rows - 1) directions.push(DIRECTION.UP)
  return directions
}

// Directions that go from an edge tile to the outside of the map: the enemies leave the map by the end tile
export const getOutwardDirections = (
  column: number,
  row: number,
  rows: number = MAP_ROWS,
  columns: number = MAP_COLUMNS,
): number[] => {
  const directions: number[] = []
  if (column === 0) directions.push(DIRECTION.LEFT)
  if (column === columns - 1) directions.push(DIRECTION.RIGHT)
  if (row === 0) directions.push(DIRECTION.UP)
  if (row === rows - 1) directions.push(DIRECTION.DOWN)
  return directions
}
