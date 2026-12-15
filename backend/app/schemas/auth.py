from pydantic import BaseModel, Field, field_validator


class LoginColaboradorRequest(BaseModel):
    user_id: str = Field(..., min_length=1, description="Número de colaborador / ID de usuario")

    @field_validator("user_id")
    @classmethod
    def limpiar_user_id(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("El user_id no puede estar vacío")
        return v_clean


class LoginAdminRequest(BaseModel):
    user_id: str = Field(..., min_length=1, description="ID del administrador o super_admin")
    password: str = Field(..., min_length=1, description="Contraseña de acceso")

    @field_validator("user_id")
    @classmethod
    def limpiar_user_id(cls, v: str) -> str:
        v_clean = v.strip()
        if not v_clean:
            raise ValueError("El user_id no puede estar vacío")
        return v_clean