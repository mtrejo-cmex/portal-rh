from sqlalchemy import Column, Integer, String
from app.db.qa_session import QABase


class Empleado(QABase):
    __tablename__ = "empleado"
    __table_args__ = {"schema": "dbo"}

    no_empleado = Column(Integer, primary_key=True, index=True)
    usuario_rh = Column(String(6), nullable=False, unique=True)
    apellido_paterno = Column(String(30), nullable=False)
    apellido_materno = Column(String(30), nullable=False)
    nombre = Column(String(50), nullable=False)
    usuario_dominio = Column(String(25), nullable=True)
    estatus = Column(Integer, nullable=False, default=1)
    foto_empleado = Column(String(250), nullable=True)

    @property
    def nombre_completo(self) -> str:
        return f"{self.nombre} {self.apellido_paterno} {self.apellido_materno}".strip()