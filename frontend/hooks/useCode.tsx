import { useState, useEffect } from "react";
import { startCode } from "../data/startCode";

export default function useDiagram() {
    const [code, setCode] = useState(() => {
        const savedCode = localStorage.getItem("code") || "";
        return savedCode.length > 0 ? savedCode : startCode
    })

    const [terminal, setTerminal] = useState("")
    const [serial, setSerial] = useState("")

    useEffect(() => {
        localStorage.setItem("code", code)
    }, [code])

    return {code, setCode, terminal, setTerminal, serial, setSerial}
}