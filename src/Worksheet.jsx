// CB computation worksheet in DTR Part III, Appendix P notation:
//   CB = [(D1 × W1) + (D2 × W2) + … ] / GVW

const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—')

export const Sym = ({ s, i }) => (
  <span className="sym">
    {s}
    <sub>{i}</sub>
  </span>
)

/**
 * @param {{ axles: {name: string, distance: number, weight: number}[], result: null | {grossWeight:number,totalMoment:number,exactCb:number,cb:number} }} props
 */
export default function Worksheet({ axles, result }) {
  const n = axles.length
  const idx = axles.map((_, i) => i + 1)
  const joined = (render) =>
    idx.map((i, k) => (
      <span key={i}>
        {k > 0 && ' + '}
        {render(i)}
      </span>
    ))

  return (
    <div className="worksheet">
      <h3>Computation</h3>
      <table className="ws-table">
        <thead>
          <tr>
            <th>Axle</th>
            <th className="num">D (in from RDL)</th>
            <th className="op" aria-hidden="true" />
            <th className="num">W (lbs)</th>
            <th className="op" aria-hidden="true" />
            <th className="num">Moment (in-lbs)</th>
          </tr>
        </thead>
        <tbody>
          {axles.map((a, k) => {
            const i = k + 1
            const m = a.distance * a.weight
            return (
              <tr key={i}>
                <td className="ws-name">{a.name || `Axle ${i}`}</td>
                <td className="num"><Sym s="D" i={i} /> {fmt(a.distance)}</td>
                <td className="op">×</td>
                <td className="num"><Sym s="W" i={i} /> {fmt(a.weight)}</td>
                <td className="op">=</td>
                <td className="num"><Sym s="M" i={i} /> {fmt(m)}</td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Totals</td>
            <td className="num"><span className="sym">GVW</span> {result ? fmt(result.grossWeight) : '—'}</td>
            <td />
            <td className="num"><span className="sym">ΣM</span> {result ? fmt(result.totalMoment) : '—'}</td>
          </tr>
        </tfoot>
      </table>

      <div className="ws-steps">
        <div className="ws-step">
          <span className="ws-lhs">GVW</span>
          <span className="ws-eq">=</span>
          <span>
            {joined((i) => <Sym s="W" i={i} />)}
            {result && <> = <strong>{fmt(result.grossWeight)} lbs</strong></>}
          </span>
        </div>

        <div className="ws-step">
          <span className="ws-lhs">CB</span>
          <span className="ws-eq">=</span>
          <span className="frac">
            <span className="frac-num">{joined((i) => <>(<Sym s="D" i={i} /> × <Sym s="W" i={i} />)</>)}</span>
            <span className="frac-den">GVW</span>
          </span>
        </div>

        {result && (
          <>
            <div className="ws-step">
              <span className="ws-lhs" />
              <span className="ws-eq">=</span>
              <span className="frac">
                <span className="frac-num">
                  {axles.map((a, k) => (
                    <span key={k}>
                      {k > 0 && ' + '}({fmt(a.distance)} × {fmt(a.weight)})
                    </span>
                  ))}
                </span>
                <span className="frac-den">{fmt(result.grossWeight)}</span>
              </span>
            </div>
            <div className="ws-step">
              <span className="ws-lhs" />
              <span className="ws-eq">=</span>
              <span>
                {fmt(result.totalMoment)} ÷ {fmt(result.grossWeight)} = {result.exactCb.toFixed(2)}"
              </span>
            </div>
            <div className="ws-step ws-final">
              <span className="ws-lhs">CB</span>
              <span className="ws-eq">=</span>
              <span>
                <strong>{result.cb}" from RDL</strong>
                <span className="muted"> (nearest whole inch; .5 and up rounds up)</span>
              </span>
            </div>
          </>
        )}
        {!result && n > 0 && <p className="muted small">Enter every D and W to finish the computation.</p>}
      </div>
    </div>
  )
}
