import { useCallback, useEffect, useState } from 'react'
import { DndContext, DragOverlay, pointerWithin } from '@dnd-kit/core'
import { snapCenterToCursor } from '@dnd-kit/modifiers'
import Molecule from '../components/Molecule.jsx'
import Infobox from '../components/Infobox.jsx'
import FeaturedInfobox from '../components/FeaturedInfobox.jsx'
import RejectionInfobox from '../components/RejectionInfobox.jsx'
import AtomBar from '../components/AtomBar.jsx'
import TrashButton, { TRASH_ID } from '../components/TrashButton.jsx'
import JournalButton from '../components/JournalButton.jsx'
import Journal from '../components/Journal.jsx'
import QuizButton from '../components/QuizButton.jsx'
import AchievementToast from '../components/AchievementToast.jsx'
import CanvasBar from '../components/CanvasBar.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Sandbox, { SANDBOX_ID } from '../components/Sandbox.jsx'
import { useGame } from '../context/useGame.js'
import { dropPosition } from '../logic/dropPosition.js'
import { itemsInRect, mergeSelection, toggleSelection } from '../logic/selection.js'
import { getProgress } from '../logic/progress.js'
import { ACHIEVEMENTS, unlockedAchievements } from '../logic/achievements.js'
import { STAGES } from '../data/stages.js'
import { atoms, getFeatured } from '../logic/gameData.js'
import './SandboxPage.css'

const DUPLICATE_OFFSET = 30
const UNDO_VISIBLE_MS = 6000
const CLICK_DISTANCE = 4

const isTyping = (target) => ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName)

const metalSymbols = new Set(atoms.filter((atom) => atom.group === 'kovina').map((atom) => atom.symbol))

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
        removed,
        addToCanvas,
        moveOnCanvas,
        moveMany,
        removeMany,
        undoRemove,
        duplicate,
        combineOnCanvas,
        getSubstance,
        isFragment,
        dismissResult,
        setUnlockAll,
        unlockAtom,
        reset,
    } = useGame()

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

    const achievements = unlockedAchievements(discoveries, isFragment)
    const [knownAchievements, setKnownAchievements] = useState(achievements)
    const [toastQueue, setToastQueue] = useState([])
    const freshAchievements = achievements.filter((id) => !knownAchievements.includes(id))
    if (freshAchievements.length > 0) {
        setKnownAchievements(achievements)
        setToastQueue((queue) => [...queue, ...freshAchievements])
    }
    const toast = ACHIEVEMENTS.find((a) => a.id === toastQueue[0])
    const nextToast = useCallback(() => setToastQueue((queue) => queue.slice(1)), [])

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

    const [journalFocus, setJournalFocus] = useState(null)
    const openJournal = (focusId = null) => {
        setJournalFocus(focusId)
        setJournalOpen(true)
        setHasUnseenDiscovery(false)
    }

    const [selectedIds, setSelectedIds] = useState([])
    const [groupOffset, setGroupOffset] = useState(null)
    const [undoVisible, setUndoVisible] = useState(false)
    const selected = selectedIds.filter((id) => canvas.some((item) => item.id === id))

    useEffect(() => {
        if (!undoVisible) return
        const timer = setTimeout(() => setUndoVisible(false), UNDO_VISIBLE_MS)
        return () => clearTimeout(timer)
    }, [undoVisible, removed])

    const removeItems = (ids) => {
        removeMany(ids)
        setSelectedIds([])
        setUndoVisible(true)
    }

    const undo = () => {
        undoRemove()
        setUndoVisible(false)
    }

    const handleMarqueeSelect = useCallback(
        (rect, additive) => setSelectedIds((current) => mergeSelection(current, itemsInRect(canvas, rect), additive)),
        [canvas],
    )
    const clearSelection = useCallback(() => setSelectedIds([]), [])

    const handleItemDoubleClick = (id) => {
        const item = canvas.find((candidate) => candidate.id === id)
        if (discoveredSubstances.some((substance) => substance?.id === item?.substanceId)) {
            openJournal(item.substanceId)
            markSeen(item.substanceId)
        }
    }

    useEffect(() => {
        if (journalOpen) return
        const onKey = (event) => {
            if (isTyping(event.target)) return
            const modifier = event.ctrlKey || event.metaKey
            const key = event.key.toLowerCase()
            if ((event.key === 'Delete' || event.key === 'Backspace') && selected.length > 0) {
                event.preventDefault()
                removeItems(selected)
            } else if (event.key === 'Escape') {
                setSelectedIds([])
            } else if (modifier && key === 'a') {
                event.preventDefault()
                setSelectedIds(canvas.map((item) => item.id))
            } else if (modifier && key === 'd' && selected.length > 0) {
                event.preventDefault()
                duplicate(selected, DUPLICATE_OFFSET)
            } else if (modifier && key === 'z' && removed.length > 0) {
                event.preventDefault()
                undo()
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    })
    const markSeen = (id) => setNewIds((prev) => prev.filter((seen) => seen !== id))

    // Začni znova: izbriše shranjen napredek in počisti oznake dnevnika.
    const handleReset = () => {
        reset()
        setSelectedIds([])
        setUndoVisible(false)
        setKnownAchievements([])
        setToastQueue([])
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
        const group = Boolean(canvasId) && selected.length > 1 && selected.includes(canvasId)
        setDragged({ substanceId, fromPalette: !canvasId, group })
        // Premik prestavi element na konec seznama in brskalnik bi animacije nastanka zagnal znova.
        if (canvasId) setLastBond(null)
    }

    const handleDragMove = (event) => {
        if (dragged?.group) setGroupOffset({ dx: event.delta.x, dy: event.delta.y })
    }

    const handleDragEnd = (event) => {
        const group = dragged?.group
        setDragged(null)
        setGroupOffset(null)
        const { substanceId, canvasId, x, y } = event.active.data.current
        const target = event.over?.id
        const clicked = canvasId && Math.hypot(event.delta.x, event.delta.y) < CLICK_DISTANCE

        if (clicked) {
            const { shiftKey, ctrlKey, metaKey } = event.activatorEvent ?? {}
            setSelectedIds(toggleSelection(selected, canvasId, shiftKey || ctrlKey || metaKey))
            return
        }

        if (target === TRASH_ID) {
            if (canvasId) removeItems(group ? selected : [canvasId])
            return
        }
        if (target !== SANDBOX_ID) return

        if (group) {
            moveMany(selected, event.delta.x, event.delta.y)
        } else if (canvasId) {
            moveOnCanvas(canvasId, x + event.delta.x, y + event.delta.y)
        } else {
            const drop = dropPosition(event)
            addToCanvas(substanceId, drop.x, drop.y)
        }
    }

    // z palete atom sledi kazalcu; molekula s platna pa ohrani odmik od točke prijema
    const overlayModifiers = dragged?.fromPalette ? [snapCenterToCursor] : []

    return (
        <>
            <DndContext
                collisionDetection={pointerWithin}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
                onDragCancel={() => {
                    setDragged(null)
                    setGroupOffset(null)
                }}
            >
                <div className="sandbox-page">
                    {/* Platno čez cel zaslon */}
                    <Sandbox
                        items={canvas}
                        rejection={rejection}
                        fusion={fusion}
                        liftedId={liftedId}
                        selectedIds={selected}
                        groupOffset={groupOffset}
                        onBond={handleBond}
                        onRejectEnd={() => setLastBond(null)}
                        onMarqueeSelect={handleMarqueeSelect}
                        onEmptyClick={clearSelection}
                        onItemDoubleClick={handleItemDoubleClick}
                    />

                    {/* Floating islands nad platnom */}
                    <AtomBar
                        inventory={inventory}
                        allUnlocked={allUnlocked}
                        onToggleUnlockAll={setUnlockAll}
                    />
                    <TrashButton
                        isDragging={dragged !== null}
                        onClick={() => selected.length > 0 && removeItems(selected)}
                    />
                    <CanvasBar
                        selectedCount={selected.length}
                        removedCount={undoVisible ? removed.length : 0}
                        onDuplicate={() => duplicate(selected, DUPLICATE_OFFSET)}
                        onDelete={() => removeItems(selected)}
                        onClearSelection={clearSelection}
                        onUndo={undo}
                    />
                    <ProgressBar />
                    <QuizButton />
                    <JournalButton
                        onClick={() => openJournal()}
                        hasUnseen={hasUnseenDiscovery}
                        shakeKey={journalShake}
                    />
                </div>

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

            {toast && <AchievementToast key={toast.id} achievement={toast} onDone={nextToast} />}

            {journalOpen && (
                <Journal
                    substances={discoveredSubstances}
                    discoveries={discoveries}
                    newIds={newIds}
                    achievements={achievements}
                    initialSelectedId={journalFocus}
                    onClose={() => setJournalOpen(false)}
                    onSeen={markSeen}
                    onReset={handleReset}
                />
            )}
        </>
    )
}

export default SandboxPage
