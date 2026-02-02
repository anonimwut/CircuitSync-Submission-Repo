export interface Message {
    message: string;
    sender: "bot" | "user";
    time: number;
}