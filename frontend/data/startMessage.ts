import { Message } from "../types/Message"
import { prompts } from "./prompts"

export const startMessage: Message[] = [
    {
        message: prompts.USER_WELCOME,
        sender: "bot",
        time: 0,
    },

    // {
    //     message: "Test user message",
    //     sender: "user",
    //     time: 2,
    // },
]