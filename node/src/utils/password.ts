import { createHash } from 'node:crypto'

// 密码加密(md5)
export function hashPassword(password: string): string {
  return createHash('md5').update(password).digest('hex')
}

// 校验密码
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}
