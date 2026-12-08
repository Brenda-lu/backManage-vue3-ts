import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

export function formatUTC(utc: string, format: string = 'YYYY-MM-DD HH:mm:ss') {
  return dayjs(utc).utcOffset(8).format(format)
}
