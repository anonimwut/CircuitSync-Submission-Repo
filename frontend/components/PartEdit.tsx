import React from "react"
import { useState, useEffect } from "react"
import { Part, TypeMap } from "../types/Diagram"

interface PartEditProps {
    part: Part
    updateDiagram: (id: number, data: Partial<Part>) => void,
    addPin: (id: number, pinName: string) => void,
    onClose: () => void
}

export default function PartEdit({ 
    part, updateDiagram, onClose, addPin
}: PartEditProps) {
    const [ type, setType ] = useState(part.type)
    const [ input, setInput ] = useState(part.attrs.name) // input is custom name
    const [ pinName, setPinName ] = useState("")

    useEffect(() => {
        setInput(part.attrs.name)
    }, [part])

    // rerender parts when select
    useEffect(() => {
        const attr = { ...TypeMap[type] }
        updateDiagram(part.id, { type, attrs: attr })
    }, [type])

    // show custom name when input changes
    useEffect(() => {
        if (type !== "custom" || !input.trim()) return

        updateDiagram(part.id, { attrs: {...part.attrs, name: input }})
    }, [input, type])

    return (
        <div
        className="absolute bg-white shadow-md p-2"
        style={{
            left: part.left + 110,
            top: part.top,
        }}>
            
            <div
            className="flex flex-col space-y-2">
                <div
                className="flex flex-col space-x-1.5 space-y-1.5">
                    <div
                    className="flex justify-between">
                        <select
                        value={type}
                        onChange={(e) => setType(e.target.value as Part["type"])}
                        className="p-1"
                        >
                            {Object.keys(TypeMap).map((type) => (
                                <option
                                key={type}>
                                    {type}
                                </option>)
                            )}
                            
                        </select>
                        <button
                        onClick={onClose}
                        type="button"
                        className="text-gray-400 font-bold text-lg hover:text-gray-700">
                            x
                        </button>
                    </div>
                    {type === "custom" && <div
                    className="flex justify-between">
                        <text
                        className="text-black">
                            Name 
                        </text>
                        <input
                            value={input}
                            className="w-30 border-gray-400 border rounded-sm"
                            onChange={(e) => setInput(e.target.value)}>
                        </input>
                    </div>}
                </div>
                

                {type === "custom" && <div
                className="flex justify-between space-x-1.5">
                    <button
                    type="button"
                    className="bg-gray-400 px-1.5 text-white rounded-sm hover:bg-gray-500"
                    onClick={() => {
                        addPin(part.id, pinName)
                        setPinName("")
                    }}>
                        Add Pin
                    </button>
                    <input
                    value={pinName}
                    className="w-30 border-gray-400 border rounded-sm"
                    onChange={(e) => setPinName(e.target.value)}>
                    </input>
                </div>}
            </div>
        </div>
    )
}