import re
import filetype
from datetime import datetime
from database.db import SessionLocal, Region, Comuna

def validate_region(region_str):
    try:
        region_id = int(region_str)
    except (TypeError, ValueError):
        return None, "ID de región no válido."

    session = SessionLocal()
    exists = session.query(Region).get(region_id) is not None
    session.close()
    if not exists:
        return None, "Región inválida."

    return region_id, None


def validate_commune(comuna_str, region_id):
    if not comuna_str:
        return None, "Debes seleccionar una comuna."
    try:
        comuna_id = int(comuna_str)
    except (TypeError, ValueError):
        return None, "ID de comuna no válido."

    session = SessionLocal()
    try:
        comuna = session.query(Comuna).get(comuna_id)
        if comuna is None:
            return None, "Comuna inválida."
        if comuna.region_id != region_id:
            return None, "Esta comuna no pertenece a la región seleccionada."
    finally:
        session.close()

    return comuna_id, None

def validate_sector(sector):
    if sector and len(sector) > 100:
        return None, "Sector no puede exceder 100 caracteres."
    return sector, None




def validate_contacts(medios, datos):
    pares = [(m.strip(), d.strip()) for m, d in zip(medios, datos)
             if m.strip() or d.strip()]
    if len(pares) < 1:
        return [], [], "Debes agregar al menos un método de contacto."
    if len(pares) > 5:
        return [], [], "No puedes agregar más de 5 contactos."

    ALLOWED = {"whatsapp", "telegram", "X", "instagram", "tiktok", "otra"}
    medios_validos, datos_validos = [], []
    for i, (m, d) in enumerate(pares, start=1):
        if m not in ALLOWED:
            return [], [], f"Medio inválido en contacto #{i}."
        if not (4 <= len(d) <= 50):
            return [], [], f"ID/URL debe tener entre 4 y 50 caracteres en contacto #{i}."
        medios_validos.append(m)
        datos_validos.append(d)

    return medios_validos, datos_validos, None


def validate_publisher(nombre):
    if not nombre:
        return None, "Debes ingresar un nombre."
    if not (3 <= len(nombre) <= 200):
        return None, "Nombre debe tener entre 3 y 200 caracteres."
    return nombre, None


def validate_email(email):
    if not email:
        return None, "Email obligatorio."
    if len(email) > 100:
        return None, "Email no puede superar 100 caracteres."

    pattern = r"^[\w\.-]+@[\w\.-]+\.\w+$"
    if not re.match(pattern, email):
        return None, "Formato de email inválido."

    return email, None


def validate_phone(telefono):
    if not telefono:
        return None, None

    pattern = r'^\+[0-9]{3}\.[0-9]{8}$'
    if not re.match(pattern, telefono):
        return None, "Teléfono con formato inválido (+NNN.NNNNNNNN)."

    return telefono, None


def validate_pet_type(tipo):
    if tipo not in ("gato", "perro"):
        return None, "Debes escoger gato o perro."
    return tipo, None


def validate_quantity(cantidad_str):
    try:
        cantidad = int(cantidad_str)
    except (TypeError, ValueError):
        return None, "Cantidad debe ser un número entero."
    if cantidad < 1:
        return None, "Cantidad mínima 1."
    return cantidad, None


def validate_age(edad_str):
    try:
        edad = int(edad_str)
    except (TypeError, ValueError):
        return None, "Edad debe ser un número entero."
    if edad < 1:
        return None, "Edad mínima 1."
    return edad, None


def validate_unit(unidad):
    if unidad not in ("a", "m"):
        return None, "Selecciona meses ('m') o años ('a')."
    return unidad, None


def validate_fecha_entrega(fecha_str, fecha_minima):
    if not fecha_str:
        return None, "Debes indicar la fecha de entrega."
    try:
        fecha = datetime.fromisoformat(fecha_str)
    except ValueError:
        return None, "Formato de fecha inválido."
    if fecha < fecha_minima:
        return None, "Fecha de entrega no puede ser anterior a la mínima permitida."
    return fecha, None


def validate_photos(files):
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}
    ALLOWED_MIMETYPES  = {"image/jpeg", "image/png", "image/gif"}

    if len(files) < 1:
        return None, "Debes subir al menos una foto."
    if len(files) > 5:
        return None, "No puedes subir más de 5 fotos."

    for i, f in enumerate(files, start=1):
        if f is None or f.filename == "":
            return None, f"El archivo #{i} es inválido o está vacío."

        # detectar tipo usando filetype
        kind = filetype.guess(f)
        if kind is None:
            return None, f"El archivo #{i} no es una imagen válida."
        if kind.extension not in ALLOWED_EXTENSIONS:
            ext_list = ", ".join(ALLOWED_EXTENSIONS)
            return None, f"Extensión inválida en foto #{i}. Debe ser: {ext_list}."
        if kind.mime not in ALLOWED_MIMETYPES:
            return None, f"MIME inválido en foto #{i}."

    return files, None

def validate_description(descripcion):
    if not descripcion:
        return None, None

    if len(descripcion) > 700:
        return None, "La descripción no puede exceder 700 caracteres."
    return descripcion, None