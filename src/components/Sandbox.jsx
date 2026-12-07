import { useRef, useState } from 'react'
import { useDraggable, useDroppable } from '@dnd-kit/core'
import { electronTransfers } from '../logic/electronTransfers.js'
import { getStructure } from '../logic/structures.js'
import { getSubstance } from '../logic/gameData.js'
import { DEFAULT_DIAMETER } from '../logic/atomSize.js'
import { useBondDrag } from '../logic/useBondDrag.js'
import Atom from './Atom.jsx'
import Molecule from './Molecule.jsx'
import './Sandbox.css'

export const SANDBOX_ID = 'sandbox'

const NUDGE_DISTANCE = 16

// Smer, v katero se element ob neuspeli vezi sune proti drugemu, preden se odbije nazaj.
function nudgeToward(item, other) {
  const dx = other.x - item.x
  const dy = other.y - item.y
  const length = Math.hypot(dx, dy) || 1
  return { x: (dx / length) * NUDGE_DISTANCE, y: (dy / length) * NUDGE_DISTANCE }
}

function bodyStyle(nudge, appear) {
  if (nudge) return { '--nudge-x': `${nudge.x}px`, '--nudge-y': `${nudge.y}px` }
  if (appear) return { '--from-x': `${appear.fromX}px`, '--from-y': `${appear.fromY}px` }
  return undefined
}

// Elektron preleti s kovine na nekovino; nato se kation skrči, anion pa zraste.
function ElectronTransfers({ substanceId }) {
  return electronTransfers(getStructure(substanceId).atoms).map(({ from, to }, i) => (
    <span
      key={i}
      className="electron-transfer"
      style={{
        left: from.x,
        top: from.y,
        '--to-x': `${to.x - from.x}px`,
        '--to-y': `${to.y - from.y}px`,
        '--delay': `${i * 120}ms`,
      }}
    />
  ))
}

function PlacedItem({
  id,
  substanceId,
  x,
  y,
  bondSourceAtom,
  lifted,
  nudge,
  appear,
  selectedForBond,
  onBondSelect,
  onRemove,
  onBondStart,
  onRejectEnd,
}) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id,
    data: { substanceId, canvasId: id, x, y },
  })

  // Sredina atoma in vezi premikajo molekulo (dnd-kit na telesu), rob atoma pa začne vez,
  // zato dogodka z roba ne pustimo do telesa.
  const handleEdgeDown = (event, atom, index) => {
    if (event.target !== event.currentTarget) return
    event.stopPropagation()
    onBondStart(id, index, { x: x + atom.x, y: y + atom.y })
  }

  const ionizing = appear?.ionizing
  const structure = getStructure(substanceId)
  const actionAtomSize = Math.max(...structure.atoms.map((atom) => atom.size))
  const actionScale = Math.max(0.9, Math.min(1.15, actionAtomSize / DEFAULT_DIAMETER))
  const actionOffset = Math.ceil(actionAtomSize / 2 + 32)
  const substance = getSubstance(substanceId)
  const substanceName = substance?.name ?? substanceId
  const substanceFormula = substance?.formula ?? substanceId

  const renderAtom = (atom, index) => {
    const resizes = ionizing && atom.charge
    const className = [
      'atom-handle',
      index === bondSourceAtom && 'atom-handle--source',
      resizes && 'atom-handle--ionizing',
    ]
    return (
      <div
        className={className.filter(Boolean).join(' ')}
        style={{
          '--atom-size': `${atom.size}px`,
          '--from-scale': resizes ? atom.neutralSize / atom.size : 1,
        }}
        onPointerDown={(event) => handleEdgeDown(event, atom, index)}
      >
        <Atom symbol={atom.symbol} label={atom.label} size={atom.size} />
        <div className="atom-handle__move" />
      </div>
    )
  }

  const handleAnimationEnd = (event) => {
    if (event.target === event.currentTarget && event.animationName === 'reject-nudge') onRejectEnd()
  }

  const bodyClass = [
    'placed-item__body',
    nudge && 'placed-item__body--rejected',
    appear && 'placed-item__body--appearing',
  ]

  return (
    <div
      ref={setNodeRef}
      className={['placed-item', isDragging && 'placed-item--dragging', lifted && 'placed-item--lifted']
        .filter(Boolean)
        .join(' ')}
      style={{
        left: x,
        top: y,
        '--action-scale': actionScale,
        '--action-top': `-${actionOffset}px`,
      }}
      data-item-id={id}
    >
      <div className="placed-item__actions" role="group" aria-label={`${substanceName} dejanja`}>
        <button
          type="button"
          className="placed-item__action"
          aria-label={selectedForBond ? `Izbrano za povezavo: ${substanceName}` : `Poveži ${substanceName}`}
          aria-pressed={selectedForBond}
          title={selectedForBond ? 'Izbrano za povezavo' : 'Poveži'}
          onClick={() => onBondSelect(id)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.07 0l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" />
            <path d="M14 11a5 5 0 0 0-7.07 0l-2 2A5 5 0 0 0 12 20.07l1.15-1.15" />
          </svg>
        </button>
        <button
          type="button"
          className="placed-item__action"
          aria-label={`Odstrani ${substanceName} s platna`}
          title="Odstrani"
          onClick={() => onRemove(id, substanceId)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
          </svg>
        </button>
      </div>
      <div
        className={bodyClass.filter(Boolean).join(' ')}
        style={bodyStyle(nudge, appear)}
        onAnimationEnd={handleAnimationEnd}
        aria-label={`Premakni ${substanceFormula}, ${substanceName}`}
        {...attributes}
        {...listeners}
      >
        <Molecule substanceId={substanceId} renderAtom={renderAtom} />
        {ionizing && <ElectronTransfers substanceId={substanceId} />}
      </div>
    </div>
  )
}

function FusionGhost({ substanceId, x, y, toX, toY }) {
  return (
    <div
      className="fusion-ghost"
      style={{ left: x, top: y, '--to-x': `${toX}px`, '--to-y': `${toY}px` }}
      aria-hidden="true"
    >
      <Molecule substanceId={substanceId} />
    </div>
  )
}

function BondPreview({ from, to }) {
  return (
    <svg className="bond-preview" aria-hidden="true">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
    </svg>
  )
}

function Sandbox({ items, rejection, fusion, liftedId, onBond, onRemove, onRejectEnd }) {
  const canvasRef = useRef(null)
  const [selectedBondId, setSelectedBondId] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const { setNodeRef, isOver } = useDroppable({ id: SANDBOX_ID })
  const { bond, startBond } = useBondDrag(canvasRef, (sourceId, targetId) => {
    const { width, height } = canvasRef.current.getBoundingClientRect()
    onBond(sourceId, targetId, { width, height })
  })

  const setRefs = (node) => {
    setNodeRef(node)
    canvasRef.current = node
  }

  const handleBondSelect = (id) => {
    if (selectedBondId === id) {
      setSelectedBondId(null)
      setAnnouncement('Izbira za povezavo je preklicana.')
      return
    }

    const selectionExists = items.some((item) => item.id === selectedBondId)
    if (selectedBondId && selectionExists) {
      const { width, height } = canvasRef.current.getBoundingClientRect()
      const sourceName =
        getSubstance(items.find((item) => item.id === selectedBondId).substanceId)?.name ?? 'Delec'
      const targetName = getSubstance(items.find((item) => item.id === id).substanceId)?.name ?? 'delec'
      onBond(selectedBondId, id, { width, height })
      setSelectedBondId(null)
      setAnnouncement(`Povezujem ${sourceName} in ${targetName}.`)
      return
    }

    setSelectedBondId(id)
    const name = getSubstance(items.find((item) => item.id === id).substanceId)?.name ?? 'Delec'
    setAnnouncement(`${name} izbran. Izberi še en delec za povezavo.`)
  }

  const handleRemove = (id, substanceId) => {
    const name = getSubstance(substanceId)?.name ?? 'Delec'
    onRemove(id)
    setAnnouncement(`${name} odstranjen s platna.`)
  }

  const nudgeFor = (item) => {
    if (!rejection) return null
    const { sourceId, targetId } = rejection
    const otherId = { [sourceId]: targetId, [targetId]: sourceId }[item.id]
    const other = items.find((candidate) => candidate.id === otherId)
    return other ? nudgeToward(item, other) : null
  }

  const className = ['sandbox', isOver && 'sandbox--over', bond && 'sandbox--bonding']
    .filter(Boolean)
    .join(' ')

  return (
    <section
      id="sandbox-canvas"
      ref={setRefs}
      className={className}
      aria-label="Platno za sestavljanje atomov"
      aria-describedby="sandbox-instructions"
      tabIndex={-1}
    >
      <p id="sandbox-instructions" className="visually-hidden">
        Element lahko povlečeš na platno s kazalcem ali tipkovnico. Za povezavo lahko povlečeš z roba
        atoma ali uporabiš gumb »Poveži« pri dveh delcih. Pri tipkovniškem premikanju uporabi puščice,
        preslednico za začetek in odložitev ter Escape za preklic.
      </p>
      <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      {items.length === 0 && (
        <p className="sandbox-hint">
          <strong>ZAČNI NA PLATNU</strong>
          <span>Izberi element in ga povleci sem. Za povezavo povleci z roba enega atoma na drugega ali uporabi gumb »Poveži«.</span>
        </p>
      )}
      {fusion?.ghosts.map((ghost) => (
        <FusionGhost key={`${fusion.key}-${ghost.id}`} {...ghost} />
      ))}
      {items.map((item) => {
        const appear = fusion?.appearing.get(item.id)
        return (
          <PlacedItem
            key={item.id}
            {...item}
            bondSourceAtom={bond?.sourceId === item.id ? bond.sourceAtom : null}
            lifted={item.id === liftedId}
            nudge={nudgeFor(item)}
            appear={appear && { ...appear, ionizing: fusion.ionizing }}
            selectedForBond={item.id === selectedBondId}
            onBondSelect={handleBondSelect}
            onRemove={handleRemove}
            onBondStart={startBond}
            onRejectEnd={onRejectEnd}
          />
        )
      })}
      {bond && <BondPreview from={bond.from} to={bond.to} />}
    </section>
  )
}

export default Sandbox
