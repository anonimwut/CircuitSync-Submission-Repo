import { Panel, PanelResizeHandle } from "react-resizable-panels"
import CircuitDiagram from "./CircuitDiagram"
import { Connection, Diagram, Part } from "../types/Diagram";

interface WiringPageProps { 
    page: string;
    diagram: Diagram;
    addPart: () => void;
    updateDiagram: (id: number, data: Partial<Part>) => void,
    addPin: (id: number, pinName: string) => void,
    addConnection: (conn: Connection) => void,
}

export default function WiringPage({
    diagram, addPart, addConnection, updateDiagram, addPin
}: WiringPageProps){
    
    return(
        <>
        <PanelResizeHandle className="flex w-1 bg-gray-200 items-center" />

        <Panel
        className="flex p-2"
        defaultSize={50}>
            <div
            className="flex-col flex-1">
                <button
                onClick={() => addPart()}
                className="bg-gray-400 p-3 text-white rounded-sm hover:bg-gray-500">
                    Add
                </button>
                <CircuitDiagram 
                    diagram={diagram} 
                    updateDiagram={updateDiagram} 
                    addPin={addPin} 
                    addConnection={addConnection}
                />
            </div>
        </Panel>
        </>
    )
}