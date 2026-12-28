import { appConfig } from '@/config/app'

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-bold">
      <img src={appConfig.logo} alt="" className="size-8" />
      {appConfig.name}
    </span>
  )
}
