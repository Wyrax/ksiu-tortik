import { useRef, useState } from 'react';

let top = 10;
/** Вікно старої системи. drag — можна тягати за заголовок (лише мишею на великому екрані). */
export function Win({ title, icon, children, className = '', drag = false, heading: H = 'p', onClose, closeLabel, status, style, ...rest }) {
  const [at, setAt] = useState({ x: 0, y: 0 }); const [z, setZ] = useState(undefined); const from = useRef(null);
  const down = (e) => { if (!drag || e.target.closest('button') || matchMedia('(max-width: 1000px)').matches) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = [e.clientX - at.x, e.clientY - at.y]; };
  const move = (e) => { if (from.current) setAt({ x: e.clientX - from.current[0], y: e.clientY - from.current[1] }); };
  return (
    <section className={`os-win ${className}`} style={{ ...style, ...(drag ? { translate: `${at.x}px ${at.y}px`, zIndex: z } : {}) }} onPointerDown={drag ? () => setZ(++top) : undefined} {...rest}>
      <div className={`os-title${drag ? ' is-drag' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={() => { from.current = null; }} onPointerCancel={() => { from.current = null; }}>
        {icon}<H>{title}</H>
        {onClose ? <button type="button" className="os-x" aria-label={closeLabel} onClick={onClose}><Cross /></button> : <span className="os-x" aria-hidden="true"><Cross /></span>}
      </div>
      <div className="os-body">{children}</div>
      {status && <div className="os-status">{status}</div>}
    </section>
  );
}
const Cross = () => <svg viewBox="0 0 8 7" width="12" height="11" shapeRendering="crispEdges" aria-hidden="true"><path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0Z" fill="currentColor" /></svg>;
