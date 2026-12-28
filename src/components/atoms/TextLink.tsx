import { Link, type LinkProps } from 'react-router'

export function TextLink(props: LinkProps) {
  return <Link className="text-sm font-medium text-primary hover:underline" {...props} />
}
