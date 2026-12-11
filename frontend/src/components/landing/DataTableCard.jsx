// Table card: Uiverse.io by Rodrypaladin - https://uiverse.io/Rodrypaladin/itchy-sloth-9
// MIT License, Copyright (c) Rodrypaladin (David Rodríguez). Styles live in styles/uiverse.css (prefixed dbc-).
const ROWS = [["id", "int"], ["title", "varchar"], ["year", "int"], ["public", "boolean"]];

export default function DataTableCard() {
  return (
    <div className="dbc" aria-hidden>
      <div className="dbc-title">dataset</div>
      <div className="dbc-data">
        <div className="dbc-right">{ROWS.map(([a]) => <div key={a} className="dbc-item">{a}</div>)}</div>
        <div className="dbc-left">{ROWS.map(([, b]) => <div key={b + "l"} className="dbc-item">{b}</div>)}</div>
      </div>
    </div>
  );
}
