import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./LabelInput.css";

/* Label input, adapted from Bencho (https://bencho.dev) for this form.
   Copyright (c) 2026 Lorenzo Cabra

   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in all
   copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   SOFTWARE.

   The label rests in the field and lifts into the top edge on focus.
   The outline stays whole. Focus opens a gap under the label. */

const H = 52;
const S = 0.78;
const IN = 0.75;

export function LabelInput({
  label,
  value,
  onChange,
  type = "text",
  name,
  autoComplete,
  autoCapitalize = "off",
  inputMode,
  corner = 16,
}: {
  label: string;
  value: string;
  onChange: (valor: string) => void;
  type?: "text" | "tel";
  name?: string;
  autoComplete?: string;
  autoCapitalize?: "off" | "words";
  inputMode?: "text" | "tel";
  corner?: number;
}) {
  const r = Math.min(Math.max(corner, 0), H / 2);
  const id = `lbi-${useId().replace(/:/g, "")}`;
  const [focus, setFocus] = useState(false);
  const lab = useRef<HTMLLabelElement | null>(null);
  const box = useRef<HTMLDivElement | null>(null);
  const [lw, setLw] = useState(40);
  const [w, setW] = useState(280);

  useLayoutEffect(() => {
    const medir = () => {
      if (lab.current) setLw(lab.current.offsetWidth);
      if (box.current) setW(Math.max(180, box.current.clientWidth));
    };
    medir();
    const obs = new ResizeObserver(medir);
    if (box.current) obs.observe(box.current);
    return () => obs.disconnect();
  }, [label]);

  const up = focus || value.length > 0;
  const lx = Math.max(14, r + 4);
  const x0 = Math.max(r * 0.6, lx - 5);
  const x1 = Math.min(w - Math.max(r, 8), lx + lw * S + 5);
  const a = r - IN;
  const R = w - IN;
  const B = H - IN;
  const mid = w / 2;
  const nm = (x0 + x1) / 2;
  const gapL = `M${nm},${IN} L${x0},${IN}`;
  const gapR = `M${nm},${IN} L${x1},${IN}`;
  const right = r > 0
    ? `M${x1},${IN} L${w - r},${IN} A${a},${a} 0 0 1 ${R},${r} L${R},${H - r} A${a},${a} 0 0 1 ${w - r},${B} L${mid},${B}`
    : `M${x1},${IN} L${R},${IN} L${R},${B} L${mid},${B}`;
  const left = r > 0
    ? `M${x0},${IN} L${r},${IN} A${a},${a} 0 0 0 ${IN},${r} L${IN},${H - r} A${a},${a} 0 0 0 ${r},${B} L${mid},${B}`
    : `M${x0},${IN} L${IN},${IN} L${IN},${B} L${mid},${B}`;

  return (
    <div
      className="lbi"
      data-up={up ? "true" : "false"}
      data-focus={focus ? "true" : "false"}
      data-filled={value.length > 0 ? "true" : "false"}
    >
      <div
        className="lbi-box"
        ref={box}
        style={{ height: H, borderRadius: r, "--lbi-x": `${lx}px` } as CSSProperties}
      >
        <svg className="lbi-ring" viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
          <path d={right} />
          <path d={left} />
          <path className="lbi-gap" d={gapL} pathLength={1} />
          <path className="lbi-gap" d={gapR} pathLength={1} />
        </svg>

        <label className="lbi-label" htmlFor={id} ref={lab}>
          {[...label].map((ch, i) => (
            <span key={`${ch}-${i}`} style={{ "--i": i } as CSSProperties}>{ch === " " ? "\u00a0" : ch}</span>
          ))}
        </label>

        <input
          id={id}
          className="lbi-field"
          type={type}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          autoCorrect="off"
          inputMode={inputMode}
          spellCheck={false}
          style={{ paddingRight: lx }}
        />
      </div>
    </div>
  );
}
