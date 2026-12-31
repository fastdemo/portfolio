export function Field() {
  return (
    <div className="msc-field" aria-hidden="true">
      <div className="msc-field-base" />
      <div className="msc-field-layer msc-field-layer--glow-a">
        <div className="msc-field-shape msc-field-shape--glow-a" />
      </div>
      <div className="msc-field-layer msc-field-layer--glow-b">
        <div className="msc-field-shape msc-field-shape--glow-b" />
      </div>
      <div className="msc-field-layer msc-field-layer--slab">
        <div className="msc-field-shape msc-field-shape--slab" />
      </div>
      <div className="msc-field-layer msc-field-layer--ring-a">
        <div className="msc-field-shape msc-field-shape--ring-a" />
      </div>
      <div className="msc-field-layer msc-field-layer--ring-b">
        <div className="msc-field-shape msc-field-shape--ring-b" />
      </div>
      <div className="msc-field-grain" />
    </div>
  )
}
