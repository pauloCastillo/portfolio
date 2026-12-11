from services.base_service import BaseService
from repositories.message_repo import MessageRepository


class MessageService(BaseService[MessageRepository]):
    """
    Service Pattern - Lógica de negocio para Message.
    Sigue el principio de Single Responsibility (SRP).

    Los mensajes son datos personales del remitente: solo se listan y se
    borran desde los endpoints admin autenticados (401 sin sesión, sin
    export público). Retención: borrado manual desde el panel de
    administración, sin purga automática ni copias externas.
    """

    def __init__(self):
        super().__init__(MessageRepository())

    def list_received(self, db):
        """Bandeja de mensajes ordenada del más reciente al más antiguo."""
        return self.repository.list_received(db)
