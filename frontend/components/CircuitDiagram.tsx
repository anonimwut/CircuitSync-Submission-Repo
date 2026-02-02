import React from "react"
import useDrag from "../hooks/useDrag"
import { Diagram, Part, Connection } from "../types/Diagram"
import { useState } from "react"
import PartEdit from "./PartEdit"

const PART_WIDTH = 100
const PART_HEIGHT = 100
const PIN_RAD = 5
const BUFFER = 15

interface CircuitDiagramProps {
    diagram: Diagram,
    updateDiagram: (id: number, data: Partial<Part>) => void,
    addPin: (id: number, pinName: string) => void,
    addConnection: (conn: Connection) => void,
}


export default function CircuitDiagram ({ diagram, updateDiagram, addPin, addConnection }: CircuitDiagramProps) {
    const { startDrag, endDrag } = useDrag(updateDiagram)
    const [ edit, setEdit ] = useState<Part | null>(null)
    const [ hoverPin, setHoverPin ] = useState<{id: number; idx: number} | null>(null)
    const [ selectPin, setSelectPin ] = useState<{id: number; name: string} | null>(null)

    function pinsPos(pins: string[] = []): {name: string, x: number, y: number, side: number}[] {
        const res = []
        if(!pins.length) return res

        const perSide = Math.ceil(pins.length/4)
        const stepTop = PART_WIDTH / (perSide + 1)
        const stepSide = PART_HEIGHT / (perSide + 1)
        
        for (let i = 0; i < pins.length; i++) {
            let x = 0
            let y = 0
            const side = Math.floor(i / perSide)
            const offset = (i % perSide) + 1

            switch (side) {
                case 0: // top
                    x = stepTop * offset
                    y = 0
                    break
                case 1: // right
                    x = PART_WIDTH
                    y = stepSide * offset
                    break
                case 2: // bottom
                    x = PART_WIDTH - stepTop * offset
                    y = PART_HEIGHT
                    break
                case 3: // left
                    x = 0
                    y = PART_HEIGHT - stepSide * offset
                break
            }

            res.push({ name: pins[i], x, y, side })
        }

        return res
    }

    function handleSelectPin(
        part: Part,
        name: string,
    ) {
        if (!selectPin) {
            setSelectPin({id: part.id, name: name})
            return
        }

        // randomized color
        const color = "#" + Math.floor(Math.random() * 16777215).toString(16)
        const conn: Connection = {
            sourceId: selectPin.id,
            sourcePin: selectPin.name,
            targetId: part.id,
            targetPin: name,
            color: color
        }

        addConnection(conn)
        setSelectPin(null)
    }

    function partPos(part: Part) {
        return {
            x1: part.left,
            y1: part.top,
            x2: part.left + PART_WIDTH,
            y2: part.top + PART_HEIGHT,
        }
    }

    // return true if intersect
    function intersect(x1: number, y1: number, x2: number, y2: number, box: any) {
        let res = false
        if (y1 === y2) {
            if ((box.x1 < x1 && x1 < box.x2) || (box.x1 < x2 && x2 < box.x2)) {
                // console.log("intersect x1")
                res = true
                if (y1 >= box.y2 || y2 <= box.y1) {
                    res = false
                }
            }
        }

        if (x1 === x2) {
            if ((box.y1 < y1 && y1 < box.x2) || (box.y1 < y2 && y2 < box.y2)) {
                // console.log("intersect y1")
                res = true
                if (x1 >= box.x2 || x2 <= box.x1) {
                    res = false
                }
            }
        }

        return res
    }

    function bufferManhattan(x1: number, y1: number, side1: number, x2: number, y2: number, side2: number, parts: Part[]) {
        let bx1 = x1;
        let by1 = y1;

        if (side1 === 0)  by1 = y1 - BUFFER;
        if (side1 === 1)  bx1 = x1 + BUFFER;
        if (side1 === 2)  by1 = y1 + BUFFER;
        if (side1 === 3)  bx1 = x1 - BUFFER;

        let bx2 = x2;
        let by2 = y2;

        if (side2 === 0)  by2 = y2 - BUFFER;
        if (side2 === 1)  bx2 = x2 + BUFFER;
        if (side2 === 2)  by2 = y2 + BUFFER;
        if (side2 === 3)  bx2 = x2 - BUFFER;

        const mid = manhattan(bx1, by1, side1, bx2, by2, side2, parts)

        return (
            `M ${x1} ${y1} ` +
            `L ${bx1} ${by1} ` +
            mid.replace(/^M/, "L") + " " +
            `L ${bx2} ${by2} ` +
            `L ${x2} ${y2}`
        );
    }

    // simple heuristic
    // side 0 top, 1 right, 2 bottom, 3 left
    function manhattan(x1: number, y1: number, side1: number, x2: number, y2: number, side2: number, parts: Part[]): string {
        let path: [number, number][] = [[x1, y1]]
        // console.log(`side1: ${side1} side2: ${side2} x1:${x1} y1: ${y1} x2:${x2} y2:${y2}`)
        if ((side1 == 1 && x2 < x1) || (side2 == 0 && side1 != 0) || (side2 == 0 && side1 == 0 && y1 > y2)) { 
            path.push([x1, y2])
        } else {
            path.push([x2, y1])
        }
        path.push([x2, y2])
        // console.log(path)

        for (const p of parts) {
            const box = partPos(p)
            let idx = 1
            for (let i = 0; i < path.length - 1; i++) {
                const [xA, yA] = path[i]
                const [xB, yB] = path[i + 1]
                if (intersect(xA, yA, xB, yB, box)) {
                    console.log(`box index: ${idx}`)
                    console.log(`x1: ${xA} y1: ${yA} x2: ${xB} y2: ${yB} bx1: ${box.x1} by1: ${box.y1} bx2: ${box.x2} by2: ${box.y2}`)
                    console.log("intersect!")
                    const detourY =
                    yA < box.y1 ? box.y1 : box.y2

                    const detour = [
                        [xA, yA],
                        [xA, detourY],
                        [xB, detourY],
                    ]

                    path = [...path.slice(0, i), ...detour]
                    path.push([x2, detourY])
                    path.push([x2, y2])

                    break
                }
            }
            idx ++
        }

        return path.map((p, idx) => 
            idx === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`).join(" ");
    }


    return (
        <div
        className="relative w-full h-full">
            <svg
            className="bg-slate-50 w-full h-full"
            >
                {diagram.parts.map((part) => (
                    <g
                        key={part.id}
                        onMouseDown={(e) => startDrag(e, part)}
                        onMouseUp={endDrag}
                        onDoubleClick={() => setEdit(part)}
                    >
                        <rect
                        width={PART_WIDTH}
                        height={PART_HEIGHT}
                        x={part.left}
                        y={part.top}
                        rx={5}
                        fill="slate"
                        opacity={0.4}
                        />
                        <text
                        x={part.left + PART_WIDTH / 2}
                        y={part.top + PART_HEIGHT / 2}
                        textAnchor="middle"
                        fill="white"
                        fontWeight="bold"
                        className="max-w-90"
                        >
                        {part.type === "custom" ? 
                        part.attrs.name : part.type}
                        </text>

                        {pinsPos(part.attrs.pins).map((pin, idx) => (
                            <g key={idx}>
                                <circle
                                cx={part.left + pin.x}
                                cy={part.top + pin.y}
                                r={PIN_RAD}
                                fill={hoverPin?.id === part.id && hoverPin?.idx === idx
                                    ? "slate"
                                    : selectPin?.id === part.id && selectPin?.name === pin.name
                                    ? "gray"
                                    : "white"}
                                stroke="gray"
                                onMouseEnter={() => setHoverPin({id: part.id, idx: idx})}
                                onMouseLeave={() => setHoverPin(null)}
                                onClick={() => handleSelectPin(part, pin.name)}
                                />
                                <text
                                x={part.left + pin.x + PIN_RAD}
                                y={part.top + pin.y}
                                fill="black"   
                                >
                                    {pin.name}
                                </text>
                            </g>
                        ))}
                    </g>
                ))}

                {diagram.connections.map((conn, i) => {
                    const source = diagram.parts.find(p => p.id === conn.sourceId)
                    const target = diagram.parts.find(p => p.id === conn.targetId)
                    if (!source || !target) return

                    const sourcePos = pinsPos(source.attrs.pins).find(p => p.name === conn.sourcePin)
                    const targetPos = pinsPos(target.attrs.pins).find(p => p.name === conn.targetPin)
                    
                    const x1 = source.left + sourcePos.x
                    const y1 = source.top + sourcePos.y
                    const side1 = sourcePos.side
                    const x2 = target.left + targetPos.x
                    const y2 = target.top + targetPos.y
                    const side2 = targetPos.side

                    return (
                        <path 
                        key={i}
                        d={bufferManhattan(x1, y1, side1, x2, y2, side2, diagram.parts)}
                        stroke={conn.color}
                        strokeWidth={3}
                        fill="none"
                        />
                    )
                })}
            </svg>
            
            {edit && <PartEdit 
                part={edit} 
                updateDiagram={updateDiagram}
                addPin={addPin}
                onClose={() => setEdit(null)} />}
        </div>
    )
}