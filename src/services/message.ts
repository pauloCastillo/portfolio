import axios from "axios";

// Espejo de MessageResponse del backend (api/app/db/schemas/message_dto.py):
// los mensajes contienen datos personales y solo se leen/borran con sesión admin.
export type Message = {
    id: number;
    name: string;
    email: string;
    service_type: string | null;
    body: string;
    is_read: boolean;
    created_at: string;
};

export default function messageService() {
    const getAllMessages = async (): Promise<Message[]> => {
        const response = await axios.get<Message[]>('/api/admin/messages');
        return response.data;
    }

    const deleteMessage = async (id: number): Promise<void> => {
        await axios.delete(`/api/admin/messages/${id}`);
    }

    return {
        getAllMessages,
        deleteMessage,
    }
}
