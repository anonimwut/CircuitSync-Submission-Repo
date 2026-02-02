import React from "react"
import { useState, useEffect } from "react"
import MessageList from "./MessageList"
import { startMessage } from "../data/startMessage"
import { Diagram } from "../types/Diagram"
import { prompts } from "../data/prompts"

interface ChatProps{ 
    page: string,
    setPage: (page: string) => void
    diagram: Diagram,
    setDiagram: (diagram: Diagram) => void
    code: string,
    setCode: (code: string) => void
    terminal: string,
    serial: string,
    flag: number,
    setFlag: (flag: number) => void
}

export default function Chat({
    page, setPage, code, setCode, diagram, setDiagram, terminal, serial, flag, setFlag
}: ChatProps){
    const [input, setInput] = useState("")
    const [messages, setMessages] = useState(() => {
        const savedMessages = JSON.parse(localStorage.getItem("messages") || "[]")
        return savedMessages.length > 0 ? savedMessages : startMessage
    });

    // contains user message and prompts only visible to AI
    // but doesn't contain AI response
    const [history, setHistory] = useState(() => {
        return localStorage.getItem("history") || ""
    });

    const [ button, setButton ] = useState<""|"confirm"|"behavior"|"options">("")
    const [ loading, setLoading ] = useState(false)

    const [ debug, setDebug ] = useState<null|"wiring"|"code"|"notsure">(null)

    useEffect(() => {
        localStorage.setItem("messages", JSON.stringify(messages))
    }, [messages])

    useEffect(() => {
        localStorage.setItem("history", history)
    }, [history])

    // flag signal from code page
    useEffect(() => {
        if (flag == 1) {
            addMessage("Is the behavior correct? ", "bot");
            setButton("behavior")
        }
    }, [flag])

    // LLM
    async function sendMessage(messages: string) {
        const res = await fetch("http://localhost:3000/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: messages }),
        });

        const data = await res.json();
        return data.response;
    }

    // no empty string input
    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!input.trim()) return;
        // prevent submission when ai loading
        if (loading) return
        
        addMessage(input, "user");
        let message = input
        setInput("");
        let nextHistory = `${history}\n[${"user input"}] ${message}`

        // AI PROMPTS different if in debug mode
        if (debug) {
            if (debug == "wiring") 
                message = prompts.WIRING_ONLY_DEBUG(message, code, serial, diagram)
            if (debug == "code")
                message = prompts.CODE_ONLY_DEBUG(message, code, serial, diagram)
            if (debug == "notsure")
                message = prompts.NOT_SURE_DEBUG(message, code, serial, diagram)

            setDebug(null)
        // AI PROMPTS DIFFER based on CURRENT PAGE
        } else {
            // add starting prompt at init
            console.log("page", {page}, "len", messages.length)
            if (page == "Dialog" && messages.length <= 1)
                message = prompts.AI_DIALOG(input)
                nextHistory = `${history}\n[${"user input"}] ${message}`
            if (page == "Wiring") {
                message = prompts.AI_WIRING(input, diagram)
            } else if (page === "Code") {
                message = prompts.AI_CODE(input, code, diagram, terminal, serial)
            }
        }

        message = `${history}\n[${"user input"}] ${message}`
        setHistory(nextHistory)
        console.log(message)

        setLoading(true)
        let response = await sendMessage(message)
        
        // AI RESPONSE DIFFER based on CURRENT PAGE
        if (page == "Wiring") {
            let aiDiagram = null
            try {
                aiDiagram = JSON.parse(response.trim())
            } catch {
                aiDiagram = null
            }

            if (aiDiagram) {
                setDiagram(aiDiagram)
                response = "Generated diagram on the right panel. "
            }
        } else if (page === "Code") {
            const isCode = response.match(/```(?:cpp)?\s*([\s\S]*?)```/)

            if (isCode) {
                const aiCode = isCode[1]
                setCode(aiCode)
                response = "Generated code on the right panel. "
            }
        }
        
        // dialog confirmation
        if (response.includes("Please confirm or edit.")) {
            setButton("confirm")
        }

        setLoading(false)
        addMessage(response, "bot")

        nextHistory = `${nextHistory}\n[${"ai output"}] ${response}`
        setHistory(nextHistory)
    }

    // handle different buttons
    function handleConfirm() {
        setButton("")
        setPage("Wiring")
    }

    function handleYes() {
        setButton("")
    }

    function handleNo() {
        addMessage("Where do you think the bug is?", "bot")
        setButton("options")
    }

    function handleWiring() {
        addMessage("Please describe the current behavior. ", "bot")
        setButton("")
        setDebug("wiring")
    }

    function handleCode() {
        addMessage("Please describe the current behavior. ", "bot")
        setButton("")
        setDebug("code")
    }

    function handleNotSure() {
        addMessage("Please describe the current behavior. ", "bot")
        setButton("")
        setDebug("notsure")
    }

    function addMessage(input: string, sender: string) {
        setMessages(prevMessages => [
            ...prevMessages,
            {
                message: input,
                sender: sender,
                time: Date.now(),
            }
        ])
    }

    return (
        <main className="flex flex-col flex-1 justify-end">
            <div
            className="p-2 flex-1 overflow-y-auto">
                <MessageList 
                    messages={messages} 
                    loading={loading} 
                    button={button}
                    onConfirm={handleConfirm}
                    onYes={handleYes}
                    onNo={handleNo}
                    onWiring={handleWiring}
                    onCode={handleCode}
                    onNotSure={handleNotSure}
                />
            </div>
            <form className="space-x-1 h-12 flex" onSubmit={handleSubmit}>
                <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder=" Type here..."
                className="rounded-md bg-slate-100 flex-1"
                />
                <button
                type="submit"
                className="w-14 rounded-md bg-slate-700 text-white hover:bg-slate-800">
                    Send
                </button>
            </form>
        </main>
    )
}