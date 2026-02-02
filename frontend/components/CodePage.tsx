import { useEffect, useState } from "react"
import Library from "./Library"
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels"


interface CodePageProps { 
    code: string,
    setCode: (code: string) => void, 
    terminal: string,
    setTerminal: (terminal: string) => void, 
    serial: string, 
    setSerial: (serial: string) => void, 
    flag: number,
    setFlag: (flag: number) => void
}

export default function CodePage({
    code, setCode, terminal, setTerminal, serial, setSerial, flag, setFlag
}: CodePageProps){
    const [activeTab, setActiveTab] = useState<"terminal" | "serial">("terminal")
    const [boards, setBoards] = useState<{name: string, fqbn: string, port: string}[]>([])
    const [board, setBoard] = useState<{fqbn: string, port: string} | null>(null)
    const [library, setLibrary] = useState(false)

    // Arduino
    async function getBoards() {
        try {
            const res = await fetch("http://localhost:3000/api/boards")
            const data = await res.json()

            const boards = (data.detected_ports || []).map(p => ({
                port: p.port?.address || "",
                name: p.matching_boards?.[0]?.name || "Unknown Device",
                fqbn: p.matching_boards?.[0]?.fqbn || ""
            }))

            setBoards(boards)
            console.log("Boards: ", boards)
            if (boards.length) {
                setBoard({fqbn: boards[0].fqbn, port: boards[0].port})
            }
        } catch (e) {
            setTerminal("No board is detected")
        }
    }

    useEffect(() => {
        getBoards()
    }, [])

    async function handleCompile() {
        if (!board) {
            setTerminal("Please select a board.")
            return
        }

        setTerminal("Compiling...\n")
        const res = await fetch("http://localhost:3000/api/compile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code, board: board.fqbn, port: board.port }),
        })
        const data = await res.json()
        setTerminal(data.output)
        if (!data.success) {
            
        }
    }

    async function handleUpload() {
        if (!board) {
            setTerminal("Please select a board. ")
            return
        }

        setTerminal("Uploading...\n")
        const res = await fetch("http://localhost:3000/api/compile-upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code, board: board.fqbn, port: board.port }),
        })
        const data = await res.json()
        setTerminal(data.output)

        if (data.success) {
            setFlag(1)
        }
    }

    useEffect(() => {
        if (activeTab !== "serial" || !board) return;

        const url = `http://localhost:3000/api/serial/${encodeURIComponent(board.port)}?baud=9600&fqbn=${board.fqbn}`;
        const es = new EventSource(url);

        es.onmessage = (event) => {
            setSerial(prev => prev + event.data + "\n");
        };

        es.onerror = () => {
            setSerial(prev => prev + "[Serial disconnected]\n");
            es.close();
        };

        return () => {
            es.close();
        };
    }, [activeTab, board]);

    useEffect(() => {
        if (activeTab === "serial") {
            setSerial("");
        }
    }, [activeTab]);


    return(
        <>        
            <PanelResizeHandle className="flex w-1 bg-gray-200 items-center"/>
            
            <Panel
            className="flex"
            defaultSize={50}>
                <PanelGroup 
                direction="vertical"
                className="flex-1 flex">
                    <Panel
                    className="flex flex-col p-2 space-y-2">
                        <div
                        className="flex space-x-2">
                            <select
                            value={board?.fqbn}
                            onChange={(e) => {
                                const selected = boards.find((b) => b.fqbn === e.target.value)
                                if (selected) setBoard({ fqbn: selected.fqbn, port: selected.port })
                            }}>
                                {boards.map((board, i) => (
                                    <option
                                    key={i}
                                    value={board.fqbn}>
                                        {board.name || board.fqbn}
                                    </option>
                                ))}
                            </select>
                            
                            <select
                            value={board?.port}
                            onChange={(e) => setBoard((prev) => prev && { ...prev, port: e.target.value })}>
                                {boards.map((b, i) => (
                                    <option key={i} value={b.port}>
                                        {b.port}
                                    </option>
                                ))}
                            </select>

                            <button
                            className="bg-gray-400 px-2 py-1 text-white rounded-sm hover:bg-gray-500"
                            onClick={handleCompile}>
                                Compile
                            </button>
                            <button
                            className="bg-gray-400 px-2 py-1 text-white rounded-sm hover:bg-gray-500"
                            onClick={handleUpload}>
                                Upload
                            </button>

                            <button
                            className="bg-gray-400 px-2 py-1 text-white rounded-sm hover:bg-gray-500"
                            onClick={() => setLibrary(true)}>
                                Library
                            </button>
                        </div>
                        <textarea
                        className="flex-1 font-mono bg-slate-50"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        />
                    </Panel>

                    <PanelResizeHandle className="flex h-1 bg-gray-200 items-center">
                        <div> 
                            
                        </div>
                    </PanelResizeHandle>

                    <Panel
                    defaultSize={25}>
                        <div
                        className="">
                            <div
                            className="space-x-2">
                                <button
                                className={activeTab === "terminal" ? "underline" : ""}
                                onClick={() => setActiveTab("terminal")}>
                                    Terminal
                                </button>
                                <button
                                className={activeTab === "serial" ? "underline" : ""}
                                onClick={() => setActiveTab("serial")}>
                                    Serial
                                </button>
                            </div>
                            <div
                            className="font-mono overflow-auto">
                                {activeTab === "terminal" && <>{terminal}</>}
                                {activeTab === "serial" && <>{serial}</>}
                            </div>
                        </div>
                    </Panel>
                </PanelGroup> 
            </Panel>
        {library && (
            <Library onClose={() => setLibrary(false)} />
        )}
        </>
    )
}