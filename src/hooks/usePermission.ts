import useLoginStore from '@/store/login/login'
export default function usePermission(permission: string) {
  const loginStore = useLoginStore()
  return loginStore.permissionIds.includes(permission)
}
