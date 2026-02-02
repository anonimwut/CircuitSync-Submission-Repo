import { useState, useEffect } from "react"
import { Part } from "../types/Diagram"

export default function useDrag(
    updateDiagram: (id: number, data: Partial<Part>) => void,
) {

    const [drag, setDrag] = useState<number | null>(null) // id of device being dragged
    const [offset, setOffset] = useState({
        x: 0,
        y: 0,
    })
    const [mousePos, setMousePos] = useState({
        x: 0,
        y: 0,
    })

    // get current mouse position
    useEffect(() => {
        function handle(e) {
            setMousePos({
                x: e.clientX,
                y: e.clientY
            })
        }
        document.addEventListener("mousemove", handle)
        return () => document.removeEventListener("mousemove", handle)
    }, [])

    // calculate mouse to device offset when start dragging
    function startDrag(e: React.MouseEvent, part: Part) {
        setOffset({
            x: mousePos.x - part.left, 
            y: mousePos.y - part.top,
        })
        setDrag(part.id)
    }

    // update device xy coordinates when dragging
    useEffect (() => {
        if (drag === null) return;
        updateDiagram(drag, {
            left: mousePos.x - offset.x,
            top: mousePos.y - offset.y,
        })
    }, [mousePos])

    // reset offset when stop dragging
    function endDrag() {
        setDrag(null)
        setOffset({
            x: 0, 
            y: 0,
        })
    }

    return { startDrag, endDrag }
}