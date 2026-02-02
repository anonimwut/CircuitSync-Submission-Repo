import { useState } from "react"
import { Panel, PanelGroup } from "react-resizable-panels";
import WiringPage from "./components/WiringPage"
import CodePage from "./components/CodePage"
import Chat from "./components/Chat"
import useDiagram from "./hooks/useDiagram";
import useCode from "./hooks/useCode"
import { setFips } from "crypto";

function App() {
  const [page, setPage] = useState("Dialog")
  const pages = ["Dialog", "Wiring", "Code"]

  const { diagram, setDiagram, addPart, addConnection, addPin, updateDiagram } = useDiagram()
  const { code, setCode, terminal, setTerminal, serial, setSerial } = useCode()
  // connect with code page
  // 0: null 1: finish 
  const [ flag, setFlag ] = useState(0)

  return (
    <div className="p-8 space-y-5 flex flex-col h-screen">
      <div className="relative flex justify-center">
        <div className="font-bold text-2xl tracking-wider absolute left-0">
          CircuitSync
        </div>
        <div className="space-x-5">
          {pages.map(p => (
            <button
            key={p} 
            onClick={() => setPage(p)}
            className="bg-slate-200 rounded-full hover:bg-slate-300 p-1">
              <div className="px-2 text-lg">
                {p}
              </div>
            </button>
          ))}
        </div>
      </div>

      <PanelGroup
      direction="horizontal">
        <Panel
        className="flex">
          <Chat 
          page={page} 
          setPage={setPage} 
          diagram={diagram} 
          setDiagram={setDiagram}
          code={code}
          setCode={setCode}
          terminal={terminal}
          serial={serial}
          flag={flag}
          setFlag={setFlag}
          />    
        </Panel>

        {page === "Wiring" && 
          <WiringPage 
          page={page}
          diagram={diagram}
          addPart={addPart}
          addConnection={addConnection}
          updateDiagram={updateDiagram}
          addPin={addPin}
          />
        }
        {page === "Code" && 
          <CodePage
          code={code}
          setCode={setCode}
          terminal={terminal}
          setTerminal={setTerminal}
          serial={serial}
          setSerial={setSerial}
          flag={flag}
          setFlag={setFlag}
          />
        }
      </PanelGroup>
    </div>
  )
}

export default App
