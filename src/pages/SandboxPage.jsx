import { useEffect, useState } from 'react'
import { DndContext, DragOverlay, pointerWithin, rectIntersection } from '@dnd-kit/core'
import { snapCenterToCursor } from '@dnd-kit/modifiers'
import Molecule from '../components/Molecule.jsx'
import Infobox from '../components/Infobox.jsx'
import FeaturedInfobox from '../components/FeaturedInfobox.jsx'
import RejectionInfobox from '../components/RejectionInfobox.jsx'
import AtomBar from '../components/AtomBar.jsx'
import TrashButton, { TRASH_ID } from '../components/TrashButton.jsx'
import JournalButton from '../components/JournalButton.jsx'
import Journal from '../components/Journal.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import EducationButton from '../components/EducationButton.jsx'
import EducationPanel from '../components/EducationPanel.jsx'
import AchievementToast from '../components/AchievementToast.jsx'
import Sandbox, { SANDBOX_ID } from '../components/Sandbox.jsx'
import { useGame } from '../context/useGame.js'
import { useEducation } from '../context/useEducation.js'
import { dropPosition } from '../logic/dropPosition.js'
import { getProgress } from '../logic/progress.js'
import { STAGES } from '../data/stages.js'
import { atoms, getFeatured } from '../logic/gameData.js'
import './SandboxPage.css'

const metalSymbols = new Set(atoms.filter((atom) => atom.group === 'kovina').map((atom) => atom.symbol))
const collisionDetection = (args) =>
    args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args)

// Reaktanta (ki ju reducer odstrani s platna) se kot duhova zlijeta v cilj,
// produkti pa zrastejo iz te točke.
function describeFusion(lastBond, lastResult, canvas) {
    const [source, target] = lastBond.reactants
    const ghosts = lastBond.reactants.map((item) => ({
        ...item,
        toX: target.x - item.x,
        toY: target.y - item.y,
    }))
    const appearing = new Map(
        lastResult.createdIds.flatMap((id) => {
            const item = canvas.find((candidate) => candidate.id === id)
            return item ? [[id, { fromX: target.x - item.x, fromY: target.y - item.y }]] : []
        }),
    )
    const ionizing = [source, target].some((item) => metalSymbols.has(item.substanceId))
    return { key: lastResult.createdIds.join(), ghosts, appearing, ionizing }
}

function SandboxPage() {
    const {
        canvas,
        inventory,
        discoveredSubstances,
        discoveries,
        lastResult,
        allUnlocked,
        addToCanvas,
        moveOnCanvas,
        removeFromCanvas,
        combineOnCanvas,
        getSubstance,
        isFragment,
        dismissResult,
        setUnlockAll,
        unlockAtom,
        reset,
    } = useGame()
    const { points, unseenAchievements, markAchievementSeen, resetEducation } = useEducation()

    // IZZIVI IN DOSEŽKI – samo UI stanje: ali je panel odprt. Obvestilo kaže prvi neviden dosežek.
    const [educationOpen, setEducationOpen] = useState(false)
    const toastAchievement = unseenAchievements[0] ?? null

    // Odklepanje atomov po stopnjah: iz odkritij izračunamo trenutno stopnjo in odklenemo atome
    // vseh stopenj do vključno te. Deluje tudi ob zagonu (npr. po osvežitvi iz shranjenih odkritij).
    // UNLOCK_ATOM je idempotenten, zato je večkratni klic varen; reducerja ne spreminjamo.
    const stage = getProgress(discoveries.map((d) => d.id)).stage
    useEffect(() => {
        for (const s of STAGES.slice(0, stage)) {
            for (const symbol of s.unlocks ?? []) unlockAtom(symbol)
        }
        // Namerno samo [stage]: unlockAtom je idempotenten, teči mora le ob prehodu stopnje.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stage])

    // INFOBOX MAIN
    const discovery =
        lastResult?.type === 'discovery' ? getSubstance(lastResult.products[0]) : null
    const featured = discovery && getFeatured(discovery.id)
    const liftedId = featured ? lastResult.createdIds[0] : null

    // REJECTION INFOBOX
    const rejectedReactants =
        lastResult?.type === 'no-recipe' ? lastResult.reactants.map(getSubstance) : null

    const [dragged, setDragged] = useState(null)
    const [lastBond, setLastBond] = useState(null)

    // LABORATORIJSKI DNEVNIK – samo UI stanje (ne v reducerju):
    // *journalOpen        – ali je dnevnik odprt
    // *hasUnseenDiscovery – rdeča pika na gumbu
    // *newIds             – snovi, označene "novo", dokler jih ne izberemo
    // *journalShake       – poveča ob vsakem odkritju, da gumb znova zatrese
    const [journalOpen, setJournalOpen] = useState(false)
    const [hasUnseenDiscovery, setHasUnseenDiscovery] = useState(false)
    const [newIds, setNewIds] = useState([])
    const [journalShake, setJournalShake] = useState(0)
    const [seenResult, setSeenResult] = useState(null)

    // Ob vsakem novem izidu preverimo, ali je odkritje nove snovi (brez fragmentov – ti niso
    // v dnevniku). Če je, vklopi piko, zatrese gumb in doda oznako "novo".
    // Prilagajanje stanja med izrisom (ne v efektu)
    if (lastResult !== seenResult) {
        setSeenResult(lastResult)
        if (lastResult?.type === 'discovery') {
            const fresh = (lastResult.newDiscoveries ?? []).filter((id) => !isFragment(id))
            if (fresh.length > 0) {
                setHasUnseenDiscovery(true)
                setNewIds((prev) => [...new Set([...prev, ...fresh])])
                setJournalShake((count) => count + 1)
            }
        }
    }

    const openJournal = () => {
        setJournalOpen(true)
        setHasUnseenDiscovery(false)
    }
    const markSeen = (id) => setNewIds((prev) => prev.filter((seen) => seen !== id))

    // Začni znova: izbriše shranjen napredek (igra + točke) in počisti oznake dnevnika.
    const handleReset = () => {
        reset()
        resetEducation()
        setEducationOpen(false)
        setNewIds([])
        setHasUnseenDiscovery(false)
        setJournalOpen(false)
    }

    const handleBond = (sourceId, targetId, bounds) => {
        const reactants = [sourceId, targetId].map((id) => canvas.find((item) => item.id === id))
        setLastBond({ sourceId, targetId, reactants })
        combineOnCanvas(sourceId, targetId, bounds)
    }

    const outcome =
        lastBond && lastResult?.sourceId === lastBond.sourceId && lastResult.targetId === lastBond.targetId
            ? lastResult
            : null
    const rejection = outcome?.type === 'no-recipe' ? lastBond : null
    const fusion = outcome && outcome.type !== 'no-recipe' ? describeFusion(lastBond, outcome, canvas) : null

    const handleDragStart = ({ active }) => {
        const { substanceId, canvasId } = active.data.current
        setDragged({ substanceId, fromPalette: !canvasId })
        // Premik prestavi element na konec seznama in brskalnik bi animacije nastanka zagnal znova.
        if (canvasId) setLastBond(null)
    }

    const handleDragEnd = (event) => {
        setDragged(null)
        const { substanceId, canvasId, x, y } = event.active.data.current
        const target = event.over?.id

        if (target === TRASH_ID) {
            if (canvasId) removeFromCanvas(canvasId)
            return
        }
        if (target !== SANDBOX_ID) return

        if (canvasId) {
            moveOnCanvas(canvasId, x + event.delta.x, y + event.delta.y)
        } else {
            const drop = dropPosition(event)
            addToCanvas(substanceId, drop.x, drop.y)
        }
    }

    // z palete atom sledi kazalcu; molekula s platna pa ohrani odmik od točke prijema
    const overlayModifiers = dragged?.fromPalette ? [snapCenterToCursor] : []
    const getDragName = (active) =>
        getSubstance(active.data.current?.substanceId)?.name ?? 'Delec'
    const accessibility = {
        screenReaderInstructions: {
            draggable:
                'Za premik pritisni preslednico ali Enter. Premikaj s puščicami, znova pritisni preslednico ali Enter za odložitev, Escape pa za preklic. Za povezavo uporabi gumba Poveži pri dveh delcih.',
        },
        announcements: {
            onDragStart({ active }) {
                return `${getDragName(active)} izbran. Za premik uporabi puščice.`
            },
            onDragOver({ active, over }) {
                if (!over) return `${getDragName(active)} ni nad ciljnim območjem.`
                if (over.id === SANDBOX_ID) return `${getDragName(active)} nad platnom.`
                if (over.id === TRASH_ID) return `${getDragName(active)} nad košem.`
                return undefined
            },
            onDragEnd({ active, over }) {
                const name = getDragName(active)
                if (over?.id === SANDBOX_ID) return `${name} odložen na platno.`
                if (over?.id === TRASH_ID && active.data.current?.canvasId) {
                    return `${name} odstranjen s platna.`
                }
                if (over?.id === TRASH_ID) {
                    return `${name} ni dodan; koš odstrani samo delce s platna.`
                }
                return `Premik delca ${name} preklican.`
            },
            onDragCancel({ active }) {
                return `Premik delca ${getDragName(active)} preklican.`
            },
        },
    }

    return (
        <>
            <DndContext
                accessibility={accessibility}
                collisionDetection={collisionDetection}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setDragged(null)}
            >
                <main className="sandbox-page">
                    <a className="skip-link" href="#sandbox-canvas">
                        Preskoči na delovno platno
                    </a>
                    {/* Platno čez cel zaslon */}
                    <Sandbox
                        items={canvas}
                        rejection={rejection}
                        fusion={fusion}
                        liftedId={liftedId}
                        onBond={handleBond}
                        onRemove={removeFromCanvas}
                        onRejectEnd={() => setLastBond(null)}
                    />

                    {/* Floating islands nad platnom */}
                    <AtomBar
                        inventory={inventory}
                        allUnlocked={allUnlocked}
                        onToggleUnlockAll={setUnlockAll}
                    />
                    <TrashButton isDragging={dragged !== null} />
                    <ProgressBar />
                    <JournalButton
                        onClick={openJournal}
                        hasUnseen={hasUnseenDiscovery}
                        shakeKey={journalShake}
                    />
                    <EducationButton
                        points={points}
                        hasUnseen={unseenAchievements.length > 0}
                        onClick={() => setEducationOpen(true)}
                    />
                </main>

                <DragOverlay modifiers={overlayModifiers} dropAnimation={null}>
                    {dragged && (
                        <div className="drag-preview">
                            <Molecule substanceId={dragged.substanceId} />
                        </div>
                    )}
                </DragOverlay>
            </DndContext>

            {featured && (
                <FeaturedInfobox
                    key={liftedId}
                    substance={discovery}
                    featured={featured}
                    originId={liftedId}
                    onClose={dismissResult}
                />
            )}

            {discovery && !featured && (
                <Infobox
                    substance={discovery}
                    variant="discovery"
                    onClose={dismissResult}
                />
            )}

            {rejectedReactants && (
                <RejectionInfobox
                    reactants={rejectedReactants}
                    reason={lastResult.reason}
                    onClose={dismissResult}
                />
            )}

            {journalOpen && (
                <Journal
                    substances={discoveredSubstances}
                    discoveries={discoveries}
                    newIds={newIds}
                    onClose={() => setJournalOpen(false)}
                    onSeen={markSeen}
                    onReset={handleReset}
                />
            )}

            {educationOpen && <EducationPanel onClose={() => setEducationOpen(false)} />}

            {/* Obvestilo počaka, da se zaprejo overlayi (velik infoboks, dnevnik, panel izzivov). */}
            {toastAchievement && !featured && !journalOpen && !educationOpen && (
                <AchievementToast
                    key={toastAchievement.id}
                    achievement={toastAchievement}
                    onClose={() => markAchievementSeen(toastAchievement.id)}
                />
            )}
        </>
    )
}

export default SandboxPage
