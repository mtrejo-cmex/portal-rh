import urllib.parse


def build_mssql_odbc_url(
    server: str,
    database: str,
    user: str,
    password: str,
    driver: str,
    encrypt: str = "no",
    trust_cert: str = "yes",
    use_sql_auth: bool = True,
) -> str:
    """Construye una URL SQLAlchemy + pyodbc segura para entornos Linux/Docker."""
    # Asegurar puerto 1433 si no se especifica puerto o instancia
    if "," not in server and ":" not in server:
        server = f"{server},1433"

    # Obligatorio en Linux/Docker para evitar timeout de Named Pipes
    if not server.startswith("tcp:"):
        server = f"tcp:{server}"

    auth_part = "Authentication=SqlPassword;" if use_sql_auth else ""

    odbc_str = (
        f"DRIVER={{{driver}}};"
        f"SERVER={server};"
        f"DATABASE={database};"
        f"UID={user};"
        f"PWD={password};"
        f"Encrypt={encrypt};"
        f"TrustServerCertificate={trust_cert};"
        f"{auth_part}"
        f"Connection Timeout=5;"
    )
    return f"mssql+pyodbc:///?odbc_connect={urllib.parse.quote_plus(odbc_str)}"