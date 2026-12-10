import useLoginStore from '@/store/login/login'
export default function usePermission(permission: string) {
  const loginStore = useLoginStore()

  // !!loginStore.permissionIds.find((item) => item.includes(permission))
  return loginStore.permissionIds.includes(permission)
}
