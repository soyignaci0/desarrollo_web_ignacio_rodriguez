from flask import Flask, request, render_template, redirect, url_for, session, flash, Response
from database import db
from werkzeug.utils import secure_filename
import hashlib
import filetype
from datetime import datetime, timedelta
import json
import os
import traceback
from database.db import create_adoption, SessionLocal
from utils.validations import (
    validate_region, validate_commune, validate_sector,
    validate_contacts, validate_publisher, validate_email,
    validate_phone, validate_pet_type, validate_quantity,
    validate_age, validate_unit, validate_fecha_entrega,
    validate_photos, validate_description
)
UPLOAD_FOLDER = 'static/uploads'

##MIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO
app = Flask(__name__)


app.secret_key = "s3cr3t_k3y"
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
# app.config['MAX_CONTENT_LENGTH'] = 16 * 1000 * 1000

# --- Auth Routes ---

@app.route("/", methods=["GET"])
def index():
    avisos = db.get_last_adoptions(limit=5)
    return render_template("index.html", avisos=avisos)


@app.route("/anuncio", methods=["GET"])
def anuncio():
    return render_template("anuncio.html", errores={}, datos=request.form)


@app.route("/anuncio", methods=["POST"])
def post_anuncio():
    errores = {}

    # 1) Región
    region_id, err = validate_region(request.form.get("region"))
    if err:
        errores["region"] = err

    # 2) Comuna
    comuna_id, err = validate_commune(request.form.get("comuna"), region_id)
    if err:
        errores["comuna"] = err

    # 3) Sector (opcional)
    sector_val, err = validate_sector(request.form.get("sector", ""))
    if err:
        errores["sector"] = err


    # 4) Contactos
    medios, datos, err = validate_contacts(
        request.form.getlist("contactos_medios[]"),
        request.form.getlist("contactos_datos[]")
    )
    if err:
        errores["contactos"] = err

    # 5) Nombre publicante
    nombre_pub, err = validate_publisher(request.form.get("nombre", "").strip())
    if err:
        errores["publicante"] = err

    # 6) Email
    email_val, err = validate_email(request.form.get("email", "").strip())
    if err:
        errores["email"] = err

    # 7) Teléfono
    telefono_val, err = validate_phone(request.form.get("telefono", "").strip())
    if err:
        errores["telefono"] = err

    # 8) Tipo de mascota
    tipo_val, err = validate_pet_type(request.form.get("tipo_mascota"))
    if err:
        errores["tipo_mascota"] = err

    # 9) Cantidad
    cantidad_val, err = validate_quantity(request.form.get("cantidad"))
    if err:
        errores["cantidad"] = err

    # 10) Edad
    edad_val, err = validate_age(request.form.get("edad"))
    if err:
        errores["edad"] = err

    # 11) Unidad de medida
    unidad_val, err = validate_unit(request.form.get("unidad"))
    if err:
        errores["unidad"] = err

    # 12) Fecha de entrega (mínimo ahora +3h)
    fecha_minima = datetime.now() + timedelta(hours=3)
    fecha_entrega_val, err = validate_fecha_entrega(
        request.form.get("fecha_entrega"), fecha_minima
    )
    if err:
        errores["fecha_entrega"] = err

    # 13) Fotos
    fotos_files, err = validate_photos(request.files.getlist("fotos"))
    if err:
        errores["fotos"] = err

    # 14) Descripción
    descripcion, err = validate_description(request.form.get("descripcion", ""))
    if err:
        errores["descripcion"] = err

    # Si hay errores, recargamos formulario
    if errores:
        print("Errores en validación:", errores)
        return render_template(
            "anuncio.html",
            errores=errores,
            datos=request.form
        )

    # Dar formato a contactos
    contactos = list(zip(medios, datos))

    # Guardar fotos
    lista_fotos = []
    for f in fotos_files:
        filename = secure_filename(f.filename)
        destino  = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        f.save(destino)
        lista_fotos.append(filename)

    # Crear el anuncio en la BD
    new_id = create_adoption(
        region_id, comuna_id, sector_val,
        nombre_pub, email_val, telefono_val,
        tipo_val, cantidad_val, edad_val, unidad_val,
        fecha_entrega_val,
        descripcion,
        contactos, lista_fotos
    )

    flash(f"Aviso creado con ID {new_id}", "success")
    return render_template("anuncio_exito.html", anuncio_id=new_id)

@app.route("/listado")
def listado():
    page = int(request.args.get("page", 1))
    avisos, total = db.get_adoptions_paginated(page=page, page_size=5)
    total_pages = (total + 4) // 5
    return render_template("listado.html", avisos=avisos, page=page, total_pages=total_pages)

@app.route("/aviso/<int:aviso_id>")
def detalle_aviso(aviso_id):
    aviso = db.get_adoption_by_id(aviso_id)
    if not aviso:
        abort(404)
    return render_template("detalle_aviso.html", aviso=aviso)



@app.route("/estadisticas", methods=["GET"])
def estadisticas():
    return render_template("estadisticas.html")

@app.route("/api/estadisticas/por_dia")
def estadisticas_por_dia():
    resultados = db.get_adoptions_grouped_by_day()
    return Response(json.dumps(resultados), content_type="application/json")

@app.route("/api/estadisticas/por_tipo")
def estadisticas_por_tipo():
    resultados = db.get_adoptions_grouped_by_type()
    datos = {}
    for r in resultados:
        datos[r["tipo"]] = r["cantidad"]
    return Response(json.dumps(datos), content_type="application/json")

@app.route("/api/estadisticas/por_mes_tipo")
def estadisticas_por_mes_tipo():
    resultados = db.get_adoptions_grouped_by_month_and_type()
    return Response(json.dumps(resultados), content_type="application/json")


@app.route("/api/comentarios/<int:aviso_id>", methods=["GET"])
def get_comentarios(aviso_id):
    try:
        comentarios = db.get_comments_by_aviso(aviso_id)
        salida = []
        for c in comentarios:
            salida.append({
                "id": c.id,
                "nombre": c.nombre,
                "texto": c.texto,
                "fecha": c.fecha.strftime("%Y-%m-%d %H:%M")
            })
        return Response(json.dumps(salida), content_type="application/json")
    except Exception:
        traceback.print_exc()
        err = {"ok": False, "mensaje": "Error al obtener comentarios"}
        return Response(json.dumps(err), status=500, content_type="application/json")


@app.route("/api/comentarios/<int:aviso_id>", methods=["POST"])
def post_comentario(aviso_id):
    try:
        nombre = (request.form.get("nombre") or "").strip()
        texto = (request.form.get("texto") or "").strip()

        errores = {}

        if len(nombre) < 3:
            errores["nombre"] = "Nombre debe tener al menos 3 caracteres."
        if len(nombre) > 80:
            errores["nombre"] = "Nombre debe tener como máximo 80 caracteres."

        if len(texto) < 5:
            errores["texto"] = "Comentario debe tener al menos 5 caracteres."

        if errores:
            payload = {"ok": False, "errores": errores}
            return Response(json.dumps(payload), status=400, content_type="application/json")

        nuevo_id = db.insert_comment(aviso_id, nombre, texto)

        payload = {"ok": True, "id": nuevo_id}
        return Response(json.dumps(payload), content_type="application/json")

    except Exception:
        traceback.print_exc()
        err = {"ok": False, "mensaje": "Error al guardar comentario"}
        return Response(json.dumps(err), status=500, content_type="application/json")


if __name__ == "__main__":
    app.run(debug=True)

