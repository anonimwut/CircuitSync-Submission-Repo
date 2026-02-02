import { useState, useEffect } from "react"
import { Diagram, Part, Connection, TypeMap, PartType } from "../types/Diagram"

export default function useDiagram() {
    const [diagram, setDiagram] = useState<Diagram>(() => {
      const saved = JSON.parse(localStorage.getItem("diagram") || "[]")
      return saved.length > 0 ? JSON.parse(saved) : { parts: [], connections: []}
    });

    useEffect(() => {
      localStorage.setItem("diagram", JSON.stringify(diagram))
    }, [diagram])
    
    function addPart() {
      const part: Part = {
        id: Date.now(),
        type: "custom",
        left: 100,
        top: 100,
        attrs: { name: "custom", pins:[] },
        rotate: 0,
      };

      setDiagram(prev => ({
        ...prev,
        parts: [...prev.parts, part],
      }));
    }

    function addConnection(conn: Connection) {
      setDiagram((prev) => ({
        ...prev,
        connections: [...prev.connections, conn]
      }))
    }

    function addPin(id: number, pinName: string) {
      if (!pinName.trim()) return

      setDiagram(prev => ({
      ...prev,
      parts: prev.parts.map(p =>
        p.id === id
          ? {
              ...p,
              attrs: {
                ...p.attrs,
                pins: [...(p.attrs.pins), pinName],
              },
            }
          : p
      ),
    }));
    }

    // use when moving components (not for adding)
    function updateDiagram(id: number, update: Partial<Part>) {
        setDiagram((prev) =>({
          ...prev, 
          parts: prev.parts.map(p => 
            p.id === id ? { ...p, ...update } : p
          )
        }))
      }      

    return { diagram, setDiagram, addPart, addConnection, addPin, updateDiagram }
}