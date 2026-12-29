export function Field() {
  return (
    <div className="lns-field" aria-hidden="true">
      <div className="lns-field-base" />
      <div className="lns-field-layer lns-field-layer--shafts-a">
        <div className="lns-field-shape lns-field-shape--shafts-a" />
      </div>
      <div className="lns-field-layer lns-field-layer--shafts-b">
        <div className="lns-field-shape lns-field-shape--shafts-b" />
      </div>
      <div className="lns-field-layer lns-field-layer--slab">
        <div className="lns-field-shape lns-field-shape--slab" />
      </div>
      <div className="lns-field-layer lns-field-layer--ring-a">
        <div className="lns-field-shape lns-field-shape--ring-a" />
      </div>
      <div className="lns-field-layer lns-field-layer--ring-b">
        <div className="lns-field-shape lns-field-shape--ring-b" />
      </div>
      <div className="lns-field-grain" />
    </div>
  )
}
