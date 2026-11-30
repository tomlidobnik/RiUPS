import './CanvasBar.css'

function CanvasBar({ selectedCount, removedCount, onDuplicate, onDelete, onClearSelection, onUndo }) {
  if (selectedCount > 0) {
    return (
      <div className="island canvas-bar" role="toolbar" aria-label="Izbrani elementi">
        <span className="canvas-bar__label">
          Izbrano: {selectedCount}
        </span>
        <button type="button" className="canvas-bar__button" onClick={onDuplicate} title="Ctrl + D">
          Podvoji
        </button>
        <button type="button" className="canvas-bar__button canvas-bar__button--danger" onClick={onDelete} title="Delete">
          Izbriši
        </button>
        <button type="button" className="canvas-bar__button" onClick={onClearSelection} title="Esc">
          Prekliči
        </button>
      </div>
    )
  }

  if (removedCount > 0) {
    return (
      <div className="island canvas-bar" role="status" aria-live="polite">
        <span className="canvas-bar__label">
          Izbrisano: {removedCount}
        </span>
        <button type="button" className="canvas-bar__button" onClick={onUndo} title="Ctrl + Z">
          Razveljavi
        </button>
      </div>
    )
  }

  return null
}

export default CanvasBar
