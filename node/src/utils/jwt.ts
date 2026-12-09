import jwt, { type SignOptions } from 'jsonwebtoken'
import { JWT_CONFIG } from '../config'

export interface ITokenPayload {
  id: number
  name: string
}

// 签发 token
export function signToken(payload: ITokenPayload): string {
  return jwt.sign(payload, JWT_CONFIG.secret, {
    expiresIn: JWT_CONFIG.expiresIn as SignOptions['expiresIn']
  })
}

// 校验并解析 token
export function verifyToken(token: string): ITokenPayload {
  return jwt.verify(token, JWT_CONFIG.secret) as ITokenPayload
}
