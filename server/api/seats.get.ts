import { busSummary, readAll } from '../utils/store'

export default defineEventHandler(async () => busSummary(await readAll()))
