
import { Message } from "../types/Message"

interface MessageListProps {
    messages: Message[];
    loading: boolean;
    button: string;
    onConfirm: () => void;
    onYes: () => void;
    onNo: () => void;
    onWiring: () => void;
    onCode: () => void;
    onNotSure: () => void;
}

export default function MessageList({
    messages, loading, button, onConfirm, onYes, onNo, onWiring, onCode, onNotSure
}: MessageListProps) {

    return (
        <div>
            {messages.map((message, idx) => {
                const isLast = idx === messages.length - 1
                const showButton = message.sender === "bot" && isLast

                return (
                    <div
                    key={message.time}
                    className={`flex flex-col p-1 ${message.sender === "user" ? "items-end" : "items-start"}`}>
                        <div
                        className={`py-2 px-3 rounded-md max-w-[70%] whitespace-pre-line break-words
                        ${message.sender === "bot" ? "bg-slate-200" : "bg-gray-200"}`}>
                            {message.message}

                            {showButton && button === "confirm" && (
                            <>
                                <div className="mt-2"/>
                                <div>
                                    <button
                                    onClick={onConfirm}
                                    className="bg-green-700 text-white p-2 rounded-md hover:bg-green-600">
                                    Confirm
                                    </button>
                                </div>
                            </>   
                            )}

                            {showButton && button === "behavior" && (
                            <>
                                <div className="mt-2"/>
                                <div
                                className="space-x-1.5">
                                    <button
                                    onClick={onYes}
                                    className="bg-green-700 text-white p-2 rounded-md hover:bg-green-600">
                                    Yes
                                    </button>
                                    <button
                                    onClick={onNo}
                                    className="bg-red-700 text-white p-2 rounded-md hover:bg-red-600">
                                    No
                                    </button>
                                </div>
                            </>   
                            )}

                            {showButton && button === "options" && (
                            <>
                                <div className="mt-2"/>
                                <div
                                className="space-x-1.5">
                                    <button
                                    onClick={onWiring}
                                    className="bg-pink-700 text-white p-2 rounded-md hover:bg-pink-600">
                                        Wiring Only
                                    </button>
                                    <button
                                    onClick={onCode}
                                    className="bg-sky-700 text-white p-2 rounded-md hover:bg-sky-600">
                                        Code Only
                                    </button>
                                    <button
                                    onClick={onNotSure}
                                    className="bg-emerald-700 text-white p-2 rounded-md hover:bg-emerald-600">
                                        Not Sure
                                    </button>
                                </div>
                            </>   
                            )}
                        </div>
                        
                    </div>
                )
            })}

            {loading && (
                <div className="px-2 py-2 rounded-md inline-flex whitespace-pre-line break-words bg-slate-300">
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                </div>
            )}
        </div>
    )
}