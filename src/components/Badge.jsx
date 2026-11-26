import { status } from '../hooks/useStore.jsx'
export default function Badge({ product }) {
  const s = status(product)
  return <span className={'badge ' + s.split(' ')[0].toLowerCase()}>{s}</span>
}
