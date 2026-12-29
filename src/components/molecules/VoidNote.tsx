/** Por qué y quién anuló algo. */
export function VoidNote({ reason, by }: { reason?: string; by?: string }) {
  return reason ? (
    <p className="rounded-control border border-danger/30 bg-danger/10 p-3 text-sm font-semibold text-danger">
      {reason}
      {by && <span className="block text-xs font-normal">Anuló {by}</span>}
    </p>
  ) : null
}
