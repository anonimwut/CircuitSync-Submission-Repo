import Chat from "./Chat"

interface DialogPageProps { page: string }

export default function DialogPage({
    page
}: DialogPageProps) {
    return (
        <div className="h-full flex flex-col">
            <Chat page={page}/>
        </div>   
    )
}